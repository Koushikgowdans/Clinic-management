from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import Base, engine, SessionLocal
from .seed import seed_if_empty
from .routers import auth_router, patients_router, doctors_router, appointments_router, dashboard_router, ws_router

app = FastAPI(title="Clinic Management API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten this to your frontend URL in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    # Creates clinic.db and all tables if they don't exist yet, then seeds
    # a demo admin user, doctors, patients, and appointments the first time.
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_if_empty(db)
    finally:
        db.close()


app.include_router(auth_router.router)
app.include_router(patients_router.router)
app.include_router(doctors_router.router)
app.include_router(appointments_router.router)
app.include_router(dashboard_router.router)
app.include_router(ws_router.router)


@app.get("/")
def root():
    return {"status": "ok", "service": "clinic-management-api"}
