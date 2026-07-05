from datetime import date, datetime, timedelta

GRACE_DAYS = 1


def next_due_date(interval_days: int, created_at: datetime, last_watered_at: datetime | None) -> date:
    anchor = last_watered_at or created_at
    return anchor.date() + timedelta(days=interval_days)


def status_for(days_until_next: int) -> str:
    if days_until_next < 0:
        return "overdue"
    if days_until_next <= 1:
        return "needs_soon"
    return "healthy"


def plant_streak(logs_sorted_asc: list[datetime], interval_days: int) -> int:
    """Consecutive on-time watering cycles ending at the most recent log.
    Broken to 0 if the plant is currently overdue beyond interval + grace."""
    if not logs_sorted_asc:
        return 0
    days_since_last = (datetime.utcnow() - logs_sorted_asc[-1]).days
    if days_since_last > interval_days + GRACE_DAYS:
        return 0
    streak = 1
    for i in range(len(logs_sorted_asc) - 1, 0, -1):
        gap = (logs_sorted_asc[i] - logs_sorted_asc[i - 1]).days
        if gap <= interval_days + GRACE_DAYS:
            streak += 1
        else:
            break
    return streak


def avg_days_between(logs_sorted_asc: list[datetime]) -> float | None:
    if len(logs_sorted_asc) < 2:
        return None
    gaps = [
        (logs_sorted_asc[i] - logs_sorted_asc[i - 1]).total_seconds() / 86400
        for i in range(1, len(logs_sorted_asc))
    ]
    return sum(gaps) / len(gaps)


def plant_computed_fields(plant) -> dict:
    logs_sorted_asc = sorted((log.watered_at for log in plant.logs))
    last_watered_at = logs_sorted_asc[-1] if logs_sorted_asc else None
    due_date = next_due_date(plant.watering_interval_days, plant.created_at, last_watered_at)
    days_until_next = (due_date - date.today()).days
    return {
        "next_watering_date": due_date,
        "days_until_next": days_until_next,
        "status": status_for(days_until_next),
        "current_streak": plant_streak(logs_sorted_asc, plant.watering_interval_days),
        "total_waterings": len(logs_sorted_asc),
        "avg_days_between_waterings": avg_days_between(logs_sorted_asc),
        "last_watered_at": last_watered_at,
    }
