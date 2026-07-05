from sqlalchemy.orm import Session
from ..models import Species
from .species_seed import SPECIES_SEED


def seed_species(db: Session) -> None:
    existing_names = {name for (name,) in db.query(Species.name).all()}
    for entry in SPECIES_SEED:
        if entry["name"] not in existing_names:
            db.add(Species(**entry))
    db.commit()
