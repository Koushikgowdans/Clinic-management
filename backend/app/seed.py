from datetime import date, timedelta

from sqlalchemy.orm import Session

from . import models
from .auth import pwd_context


def seed_if_empty(db: Session):
    """Populate the database with demo data the first time it's created."""
    if db.query(models.User).count() == 0:
        db.add(
            models.User(
                name="Clinic Admin",
                email="admin@clinic.com",
                password_hash=pwd_context.hash("admin123"),
                role="admin",
            )
        )
        # Demo doctor login — linked to the "Dr. Asha Rao" Doctor row below.
        db.add(
            models.User(
                name="Dr. Asha Rao",
                email="doctor@clinic.com",
                password_hash=pwd_context.hash("doctor123"),
                role="doctor",
            )
        )
        # Demo patient login — linked to the "Ramesh Gowda" Patient row below.
        db.add(
            models.User(
                name="Ramesh Gowda",
                email="patient@clinic.com",
                phone="9880011223",
                password_hash=pwd_context.hash("patient123"),
                role="patient",
            )
        )

    db.commit()

    doctor_user = db.query(models.User).filter(models.User.email == "doctor@clinic.com").first()
    patient_user = db.query(models.User).filter(models.User.email == "patient@clinic.com").first()

    if db.query(models.Doctor).count() == 0:
        db.add_all(
            [
                models.Doctor(name="Dr. Asha Rao", specialty="General Medicine",
                               email="asha.rao@clinic.com", user_id=doctor_user.id if doctor_user else None),
                models.Doctor(name="Dr. Vikram Shetty", specialty="Cardiology", email="vikram.shetty@clinic.com"),
                models.Doctor(name="Dr. Meera Nair", specialty="Pediatrics", email="meera.nair@clinic.com"),
                models.Doctor(name="Dr. Karan Bhat", specialty="Orthopedics", email="karan.bhat@clinic.com"),
            ]
        )

    if db.query(models.Patient).count() == 0:
        db.add_all(
            [
                models.Patient(name="Ramesh Gowda", age=45, gender="Male", phone="9880011223",
                                email="ramesh.g@example.com", address="Madikeri, Karnataka",
                                user_id=patient_user.id if patient_user else None),
                models.Patient(name="Sunita Iyer", age=32, gender="Female", phone="9880011224",
                                email="sunita.i@example.com", address="Mysuru, Karnataka"),
                models.Patient(name="Abdul Rahman", age=60, gender="Male", phone="9880011225",
                                email="abdul.r@example.com", address="Mangaluru, Karnataka"),
                models.Patient(name="Priya Menon", age=27, gender="Female", phone="9880011226",
                                email="priya.m@example.com", address="Kochi, Kerala"),
                models.Patient(name="Arjun Nair", age=8, gender="Male", phone="9880011227",
                                email="arjun.parent@example.com", address="Madikeri, Karnataka"),
            ]
        )

    db.commit()

    if db.query(models.Appointment).count() == 0:
        today = date.today()
        db.add_all(
            [
                models.Appointment(patient_id=1, doctor_id=2, date=today.isoformat(), time="10:00",
                                    status="Scheduled", reason="Chest pain follow-up"),
                models.Appointment(patient_id=2, doctor_id=1, date=today.isoformat(), time="11:30",
                                    status="Scheduled", reason="General checkup"),
                models.Appointment(patient_id=3, doctor_id=4, date=(today + timedelta(days=1)).isoformat(),
                                    time="09:15", status="Scheduled", reason="Knee pain"),
                models.Appointment(patient_id=5, doctor_id=3, date=today.isoformat(), time="15:00",
                                    status="Completed", reason="Vaccination"),
            ]
        )
        db.commit()
