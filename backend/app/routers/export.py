from datetime import datetime
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from .. import models
from ..database import get_db
from ..deps import get_device_id

router = APIRouter(tags=["export"])


@router.get("/export")
def export_data(device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    plants = (
        db.query(models.Plant)
        .options(joinedload(models.Plant.species), joinedload(models.Plant.logs))
        .filter(models.Plant.device_id == device_id)
        .all()
    )
    settings = db.get(models.ReminderSettings, device_id)

    return {
        "device_id": device_id,
        "exported_at": datetime.utcnow().isoformat(),
        "plants": [
            {
                "id": p.id,
                "name": p.name,
                "species": p.species.name if p.species else None,
                "photo_url": p.photo_url,
                "location": p.location,
                "notes": p.notes,
                "watering_interval_days": p.watering_interval_days,
                "notifications_enabled": p.notifications_enabled,
                "created_at": p.created_at.isoformat(),
                "watering_logs": [
                    log.watered_at.isoformat() for log in sorted(p.logs, key=lambda l: l.watered_at)
                ],
            }
            for p in plants
        ],
        "reminder_settings": {
            "preferred_time": settings.preferred_time.isoformat() if settings else None,
            "snooze_minutes": settings.snooze_minutes if settings else None,
        },
    }


@router.delete("/device", status_code=204)
def delete_device(device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    plant_ids = [pid for (pid,) in db.query(models.Plant.id).filter(models.Plant.device_id == device_id).all()]
    if plant_ids:
        db.query(models.WateringLog).filter(models.WateringLog.plant_id.in_(plant_ids)).delete(
            synchronize_session=False
        )
    db.query(models.Plant).filter(models.Plant.device_id == device_id).delete(synchronize_session=False)
    db.query(models.ReminderSettings).filter(models.ReminderSettings.device_id == device_id).delete(
        synchronize_session=False
    )
    db.query(models.Device).filter(models.Device.id == device_id).delete(synchronize_session=False)
    db.commit()
