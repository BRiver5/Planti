from datetime import datetime, time as dt_time
from sqlalchemy import String, Integer, Boolean, Text, DateTime, Time, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from .database import Base


class Device(Base):
    __tablename__ = "devices"

    id: Mapped[str] = mapped_column(String, primary_key=True)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)


class Species(Base):
    __tablename__ = "species"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String, unique=True, nullable=False)
    default_interval_days: Mapped[int] = mapped_column(Integer, nullable=False)
    difficulty: Mapped[str] = mapped_column(String, nullable=False)  # easy / medium / hard
    light_needs: Mapped[str] = mapped_column(Text, nullable=False)
    icon_key: Mapped[str] = mapped_column(String, nullable=False)


class Plant(Base):
    __tablename__ = "plants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    device_id: Mapped[str] = mapped_column(String, ForeignKey("devices.id"), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String, nullable=False)
    species_id: Mapped[int | None] = mapped_column(Integer, ForeignKey("species.id"), nullable=True)
    photo_url: Mapped[str | None] = mapped_column(String, nullable=True)
    location: Mapped[str | None] = mapped_column(Text, nullable=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    watering_interval_days: Mapped[int] = mapped_column(Integer, nullable=False)
    notifications_enabled: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    species: Mapped["Species | None"] = relationship("Species")
    logs: Mapped[list["WateringLog"]] = relationship(
        "WateringLog", back_populates="plant", cascade="all, delete-orphan", order_by="WateringLog.watered_at"
    )


class WateringLog(Base):
    __tablename__ = "watering_logs"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    plant_id: Mapped[int] = mapped_column(Integer, ForeignKey("plants.id"), nullable=False, index=True)
    watered_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    plant: Mapped["Plant"] = relationship("Plant", back_populates="logs")


class ReminderSettings(Base):
    __tablename__ = "reminder_settings"

    device_id: Mapped[str] = mapped_column(String, ForeignKey("devices.id"), primary_key=True)
    preferred_time: Mapped[dt_time] = mapped_column(Time, default=dt_time(9, 0), nullable=False)
    snooze_minutes: Mapped[int] = mapped_column(Integer, default=60, nullable=False)
