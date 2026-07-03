from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base

# SQLite file lives at backend/clinic.db (created automatically on first run).
SQLALCHEMY_DATABASE_URL = "sqlite:///./clinic.db"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    # Needed only for SQLite: allows the connection to be used across the
    # threads FastAPI's threadpool may dispatch requests on.
    connect_args={"check_same_thread": False},
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """FastAPI dependency: yields a DB session and always closes it afterwards."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
