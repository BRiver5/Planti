from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db
from ..deps import get_device_id

router = APIRouter(tags=["devices"])


@router.post("/devices", response_model=schemas.DeviceOut)
def register_device(device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    device = db.get(models.Device, device_id)
    if device is None:
        device = models.Device(id=device_id)
        db.add(device)
        db.commit()
        db.refresh(device)
    return device
