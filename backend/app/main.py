from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import Base, engine, SessionLocal
from .seed.seed_db import seed_species
from .routers import devices, species, plants, insights, reminders, export


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_species(db)
    finally:
        db.close()
    yield


app = FastAPI(title="Planti API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(devices.router)
app.include_router(species.router)
app.include_router(plants.router)
app.include_router(insights.router)
app.include_router(reminders.router)
app.include_router(export.router)


@app.get("/health")
def health():
    return {"status": "ok"}
