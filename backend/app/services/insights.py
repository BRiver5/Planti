from datetime import date, datetime, timedelta
from . import watering


def status_distribution(plants: list) -> dict:
    dist = {"healthy": 0, "needs_soon": 0, "overdue": 0}
    for plant in plants:
        computed = watering.plant_computed_fields(plant)
        dist[computed["status"]] += 1
    return dist


def per_plant_totals_30d(plants: list) -> list[dict]:
    cutoff = datetime.utcnow() - timedelta(days=30)
    return [
        {
            "plant_id": plant.id,
            "plant_name": plant.name,
            "count": sum(1 for log in plant.logs if log.watered_at >= cutoff),
        }
        for plant in plants
    ]


def _week_start(d: date) -> date:
    days_since_sunday = (d.weekday() + 1) % 7  # Monday=0 -> 1 ... Sunday=6 -> 0
    return d - timedelta(days=days_since_sunday)


def weekly_totals_12w(plants: list) -> list[dict]:
    today = date.today()
    current_week_start = _week_start(today)
    week_starts = [current_week_start - timedelta(weeks=i) for i in range(11, -1, -1)]
    index_by_start = {ws: i for i, ws in enumerate(week_starts)}
    counts = [0] * 12

    for plant in plants:
        for log in plant.logs:
            ws = _week_start(log.watered_at.date())
            idx = index_by_start.get(ws)
            if idx is not None:
                counts[idx] += 1

    return [{"week_start": ws.isoformat(), "count": counts[i]} for i, ws in enumerate(week_starts)]


def app_streak(plants: list) -> int:
    watered_dates = {log.watered_at.date() for plant in plants for log in plant.logs}
    today = date.today()
    cursor = today if today in watered_dates else today - timedelta(days=1)
    streak = 0
    while cursor in watered_dates:
        streak += 1
        cursor -= timedelta(days=1)
    return streak


def best_worst_plant(plants: list) -> dict:
    if not plants:
        return {"best": None, "worst": None}

    computed = [(plant, watering.plant_computed_fields(plant)) for plant in plants]

    def best_key(item):
        plant, c = item
        deviation = abs((c["avg_days_between_waterings"] or plant.watering_interval_days) - plant.watering_interval_days)
        return (-c["current_streak"], deviation)

    def worst_key(item):
        _plant, c = item
        return (c["current_streak"], c["days_until_next"])

    best_plant, best_computed = min(computed, key=best_key)
    worst_plant, worst_computed = min(computed, key=worst_key)

    return {
        "best": {
            "plant_id": best_plant.id,
            "plant_name": best_plant.name,
            "current_streak": best_computed["current_streak"],
        },
        "worst": {
            "plant_id": worst_plant.id,
            "plant_name": worst_plant.name,
            "current_streak": worst_computed["current_streak"],
            "days_until_next": worst_computed["days_until_next"],
        },
    }
