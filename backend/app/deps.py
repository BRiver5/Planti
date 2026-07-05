from typing import TypeVar
from fastapi import Header, HTTPException
from sqlalchemy.orm import Session

ModelT = TypeVar("ModelT")


def get_device_id(x_device_id: str | None = Header(default=None, alias="X-Device-Id")) -> str:
    if not x_device_id:
        raise HTTPException(status_code=400, detail="X-Device-Id header is required")
    return x_device_id


def get_or_404(db: Session, model: type[ModelT], object_id, detail: str = "Not found") -> ModelT:
    obj = db.get(model, object_id)
    if obj is None:
        raise HTTPException(status_code=404, detail=detail)
    return obj
