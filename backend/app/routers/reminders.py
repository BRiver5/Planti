from datetime import date, timedelta
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from .. import models, schemas
from ..database import get_db
from ..deps import get_device_id
from ..services import watering

router = APIRouter(tags=["reminders"])


@router.get("/reminders/upcoming", response_model=list[schemas.UpcomingReminderItem])
def get_upcoming_reminders(device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    plants = (
        db.query(models.Plant)
        .options(joinedload(models.Plant.logs))
        .filter(models.Plant.device_id == device_id)
        .all()
    )
    today = date.today()
    horizon = today + timedelta(days=7)
    items = []
    for plant in plants:
        logs_sorted_asc = sorted((log.watered_at for log in plant.logs))
        last_watered_at = logs_sorted_asc[-1] if logs_sorted_asc else None
        due = watering.next_due_date(plant.watering_interval_days, plant.created_at, last_watered_at)
        reminder_date = max(due, today)
        if reminder_date <= horizon:
            items.append(
                schemas.UpcomingReminderItem(
                    plant_id=plant.id,
                    plant_name=plant.name,
                    reminder_date=reminder_date,
                    notifications_enabled=plant.notifications_enabled,
                )
            )
    items.sort(key=lambda i: i.reminder_date)
    return items


def _get_or_create_settings(db: Session, device_id: str) -> models.ReminderSettings:
    settings = db.get(models.ReminderSettings, device_id)
    if settings is None:
        settings = models.ReminderSettings(device_id=device_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings


@router.get("/reminders/settings", response_model=schemas.ReminderSettingsOut)
def get_reminder_settings(device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    return _get_or_create_settings(db, device_id)


@router.put("/reminders/settings", response_model=schemas.ReminderSettingsOut)
def update_reminder_settings(
    payload: schemas.ReminderSettingsUpdate,
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    settings = _get_or_create_settings(db, device_id)
    updates = payload.model_dump(exclude_unset=True)
    for field, value in updates.items():
        setattr(settings, field, value)
    db.commit()
    db.refresh(settings)
    return settings
