from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func

from ..database import get_db
from .. import models
from ..auth import get_current_user

router = APIRouter(prefix="/api", tags=["dashboard"])


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    if current_user.role == "patient":
        raise HTTPException(403, "The dashboard isn't available for patient accounts.")

    today = datetime.utcnow().date().isoformat()
    appt_query = db.query(models.Appointment)

    if current_user.role == "doctor":
        doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
        if not doctor:
            raise HTTPException(404, "No doctor profile is linked to this account.")
        appt_query = appt_query.filter(models.Appointment.doctor_id == doctor.id)
        total_doctors = 1
        total_patients = (
            db.query(func.count(func.distinct(models.Appointment.patient_id)))
            .filter(models.Appointment.doctor_id == doctor.id)
            .scalar()
        )
    else:  # admin / staff — clinic-wide view
        total_patients = db.query(models.Patient).count()
        total_doctors = db.query(models.Doctor).count()

    todays_appointments = appt_query.filter(models.Appointment.date == today).count()

    by_date = (
        appt_query.with_entities(models.Appointment.date, func.count(models.Appointment.id))
        .group_by(models.Appointment.date)
        .order_by(models.Appointment.date)
        .all()
    )
    chart_data = [{"date": d, "count": c} for d, c in by_date]

    by_status = (
        appt_query.with_entities(models.Appointment.status, func.count(models.Appointment.id))
        .group_by(models.Appointment.status)
        .all()
    )
    status_data = [{"status": s, "count": c} for s, c in by_status]

    return {
        "total_patients": total_patients,
        "total_doctors": total_doctors,
        "todays_appointments": todays_appointments,
        "appointments_by_date": chart_data,
        "appointments_by_status": status_data,
    }


@router.get("/notifications")
def get_notifications(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    # A user sees notifications addressed to them personally, plus — if
    # they're admin/staff — the general (unaddressed) clinic-wide notices.
    query = db.query(models.Notification)
    if current_user.role in ("admin", "staff"):
        query = query.filter(
            (models.Notification.recipient_user_id == current_user.id)
            | (models.Notification.recipient_user_id.is_(None))
        )
    else:
        query = query.filter(models.Notification.recipient_user_id == current_user.id)

    notes = query.order_by(models.Notification.id.desc()).limit(50).all()
    return [n.to_dict() for n in notes]


@router.post("/notifications/{notification_id}/read")
def mark_read(notification_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    note = db.query(models.Notification).filter(models.Notification.id == notification_id).first()
    if not note:
        return {"detail": "not found"}
    note.read = True
    db.commit()
    db.refresh(note)
    return note.to_dict()
