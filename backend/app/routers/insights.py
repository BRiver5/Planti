from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session, joinedload
from .. import models, schemas
from ..database import get_db
from ..deps import get_device_id
from ..services import insights as insights_service

router = APIRouter(tags=["insights"])


@router.get("/insights", response_model=schemas.InsightsOut)
def get_insights(device_id: str = Depends(get_device_id), db: Session = Depends(get_db)):
    plants = (
        db.query(models.Plant)
        .options(joinedload(models.Plant.logs))
        .filter(models.Plant.device_id == device_id)
        .all()
    )
    best_worst = insights_service.best_worst_plant(plants)
    return schemas.InsightsOut(
        status_distribution=insights_service.status_distribution(plants),
        per_plant_totals_30d=insights_service.per_plant_totals_30d(plants),
        weekly_totals_12w=insights_service.weekly_totals_12w(plants),
        app_streak=insights_service.app_streak(plants),
        best_plant=best_worst["best"],
        worst_plant=best_worst["worst"],
    )
