from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from .. import models, schemas
from ..database import get_db
from ..deps import get_device_id, get_or_404

router = APIRouter(tags=["species"])


@router.get("/species", response_model=list[schemas.SpeciesOut])
def list_species(
    q: str | None = Query(default=None, description="Filter species by name (case-insensitive substring)"),
    device_id: str = Depends(get_device_id),
    db: Session = Depends(get_db),
):
    query = db.query(models.Species)
    if q:
        query = query.filter(models.Species.name.ilike(f"%{q}%"))
    return query.order_by(models.Species.name).all()


@router.get("/species/{species_id}", response_model=schemas.SpeciesOut)
def get_species(species_id: int, device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    return get_or_404(db, models.Species, species_id, detail="Species not found")
