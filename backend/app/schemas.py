from datetime import date, datetime, time
from pydantic import BaseModel, ConfigDict


class DeviceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    created_at: datetime


class SpeciesOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    default_interval_days: int
    difficulty: str
    light_needs: str
    icon_key: str


class PlantCreate(BaseModel):
    name: str
    species_id: int | None = None
    photo_url: str | None = None
    location: str | None = None
    notes: str | None = None
    watering_interval_days: int
    notifications_enabled: bool = True


class PlantUpdate(BaseModel):
    name: str | None = None
    species_id: int | None = None
    photo_url: str | None = None
    location: str | None = None
    notes: str | None = None
    watering_interval_days: int | None = None
    notifications_enabled: bool | None = None


class PlantOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    device_id: str
    name: str
    species_id: int | None
    species: SpeciesOut | None
    photo_url: str | None
    location: str | None
    notes: str | None
    watering_interval_days: int
    notifications_enabled: bool
    created_at: datetime
    next_watering_date: date
    days_until_next: int
    status: str
    current_streak: int
    total_waterings: int
    avg_days_between_waterings: float | None
    last_watered_at: datetime | None


class WateringLogOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    plant_id: int
    watered_at: datetime
    created_at: datetime


class WateringLogCreate(BaseModel):
    watered_at: datetime | None = None


class WateringLogUpdate(BaseModel):
    watered_at: datetime


class StatusDistribution(BaseModel):
    healthy: int
    needs_soon: int
    overdue: int


class PlantTotal(BaseModel):
    plant_id: int
    plant_name: str
    count: int


class WeeklyTotal(BaseModel):
    week_start: date
    count: int


class PlantSummary(BaseModel):
    plant_id: int
    plant_name: str
    current_streak: int


class WorstPlantSummary(PlantSummary):
    days_until_next: int


class InsightsOut(BaseModel):
    status_distribution: StatusDistribution
    per_plant_totals_30d: list[PlantTotal]
    weekly_totals_12w: list[WeeklyTotal]
    app_streak: int
    best_plant: PlantSummary | None
    worst_plant: WorstPlantSummary | None


class UpcomingReminderItem(BaseModel):
    plant_id: int
    plant_name: str
    reminder_date: date
    notifications_enabled: bool


class ReminderSettingsOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    preferred_time: time
    snooze_minutes: int


class ReminderSettingsUpdate(BaseModel):
    preferred_time: time | None = None
    snooze_minutes: int | None = None
