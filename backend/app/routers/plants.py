from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from .. import models, schemas
from ..database import get_db
from ..deps import get_device_id
from ..services import watering

router = APIRouter(tags=["plants"])


def _get_plant_for_device(db: Session, plant_id: int, device_id: str) -> models.Plant:
    plant = (
        db.query(models.Plant)
        .options(joinedload(models.Plant.species), joinedload(models.Plant.logs))
        .filter(models.Plant.id == plant_id, models.Plant.device_id == device_id)
        .first()
    )
    if plant is None:
        raise HTTPException(status_code=404, detail="Plant not found")
    return plant


def _serialize_plant(plant: models.Plant) -> schemas.PlantOut:
    computed = watering.plant_computed_fields(plant)
    return schemas.PlantOut(
        id=plant.id,
        device_id=plant.device_id,
        name=plant.name,
        species_id=plant.species_id,
        species=schemas.SpeciesOut.model_validate(plant.species) if plant.species else None,
        photo_url=plant.photo_url,
        location=plant.location,
        notes=plant.notes,
        watering_interval_days=plant.watering_interval_days,
        notifications_enabled=plant.notifications_enabled,
        created_at=plant.created_at,
        **computed,
    )


@router.post("/plants", response_model=schemas.PlantOut)
def create_plant(
    payload: schemas.PlantCreate,
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    if payload.species_id is not None and db.get(models.Species, payload.species_id) is None:
        raise HTTPException(status_code=400, detail="Unknown species_id")
    plant = models.Plant(device_id=device_id, **payload.model_dump())
    db.add(plant)
    db.commit()
    return _serialize_plant(_get_plant_for_device(db, plant.id, device_id))


@router.get("/plants", response_model=list[schemas.PlantOut])
def list_plants(device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    plants = (
        db.query(models.Plant)
        .options(joinedload(models.Plant.species), joinedload(models.Plant.logs))
        .filter(models.Plant.device_id == device_id)
        .order_by(models.Plant.created_at.desc())
        .all()
    )
    return [_serialize_plant(p) for p in plants]


@router.get("/plants/{plant_id}", response_model=schemas.PlantOut)
def get_plant(plant_id: int, device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    plant = _get_plant_for_device(db, plant_id, device_id)
    return _serialize_plant(plant)


@router.patch("/plants/{plant_id}", response_model=schemas.PlantOut)
def update_plant(
    plant_id: int,
    payload: schemas.PlantUpdate,
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    plant = _get_plant_for_device(db, plant_id, device_id)
    updates = payload.model_dump(exclude_unset=True)
    if "species_id" in updates and updates["species_id"] is not None:
        if db.get(models.Species, updates["species_id"]) is None:
            raise HTTPException(status_code=400, detail="Unknown species_id")
    for field, value in updates.items():
        setattr(plant, field, value)
    db.commit()
    return _serialize_plant(_get_plant_for_device(db, plant_id, device_id))


@router.delete("/plants/{plant_id}", status_code=204)
def delete_plant(plant_id: int, device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    plant = _get_plant_for_device(db, plant_id, device_id)
    db.delete(plant)
    db.commit()


@router.post("/plants/{plant_id}/water", response_model=schemas.PlantOut)
def water_plant(
    plant_id: int,
    payload: schemas.WateringLogCreate | None = None,
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    plant = _get_plant_for_device(db, plant_id, device_id)
    watered_at = payload.watered_at if payload and payload.watered_at else datetime.utcnow()
    db.add(models.WateringLog(plant_id=plant.id, watered_at=watered_at))
    db.commit()
    return _serialize_plant(_get_plant_for_device(db, plant_id, device_id))


@router.get("/plants/{plant_id}/logs", response_model=list[schemas.WateringLogOut])
def list_logs(plant_id: int, device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    plant = _get_plant_for_device(db, plant_id, device_id)
    return sorted(plant.logs, key=lambda log: log.watered_at, reverse=True)


def _get_log_for_plant(db: Session, plant_id: int, log_id: int) -> models.WateringLog:
    log = (
        db.query(models.WateringLog)
        .filter(models.WateringLog.id == log_id, models.WateringLog.plant_id == plant_id)
        .first()
    )
    if log is None:
        raise HTTPException(status_code=404, detail="Watering log not found")
    return log


@router.patch("/plants/{plant_id}/logs/{log_id}", response_model=schemas.WateringLogOut)
def update_log(
    plant_id: int,
    log_id: int,
    payload: schemas.WateringLogUpdate,
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    _get_plant_for_device(db, plant_id, device_id)
    log = _get_log_for_plant(db, plant_id, log_id)
    log.watered_at = payload.watered_at
    db.commit()
    db.refresh(log)
    return log


@router.delete("/plants/{plant_id}/logs/{log_id}", status_code=204)
def delete_log(
    plant_id: int,
    log_id: int,
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    _get_plant_for_device(db, plant_id, device_id)
    log = _get_log_for_plant(db, plant_id, log_id)
    db.delete(log)
    db.commit()
