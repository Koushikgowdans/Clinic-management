from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..crud import add_notification, staff_user_ids
from ..schemas import AppointmentCreate, AppointmentUpdate
from ..auth import get_current_user
from ..ws_manager import manager

router = APIRouter(prefix="/api/appointments", tags=["appointments"])


def _own_patient(db: Session, user: models.User) -> models.Patient:
    patient = db.query(models.Patient).filter(models.Patient.user_id == user.id).first()
    if not patient:
        raise HTTPException(404, "No patient profile is linked to this account.")
    return patient


def _own_doctor(db: Session, user: models.User) -> models.Doctor:
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == user.id).first()
    if not doctor:
        raise HTTPException(404, "No doctor profile is linked to this account.")
    return doctor


def _has_conflict(db: Session, doctor_id: int, date: str, time: str, exclude_appointment_id: int = None) -> bool:
    """True if this doctor already has a non-cancelled appointment at this exact date+time."""
    query = db.query(models.Appointment).filter(
        models.Appointment.doctor_id == doctor_id,
        models.Appointment.date == date,
        models.Appointment.time == time,
        models.Appointment.status != "Cancelled",
    )
    if exclude_appointment_id is not None:
        query = query.filter(models.Appointment.id != exclude_appointment_id)
    return db.query(query.exists()).scalar()


@router.get("")
def list_appointments(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    query = db.query(models.Appointment)

    if current_user.role == "patient":
        patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
        if not patient:
            return []
        query = query.filter(models.Appointment.patient_id == patient.id)
    elif current_user.role == "doctor":
        doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
        if not doctor:
            return []
        query = query.filter(models.Appointment.doctor_id == doctor.id)
    # admin / staff: see everything, no extra filter

    appts = query.order_by(models.Appointment.id.desc()).all()
    return [a.to_dict() for a in appts]


@router.post("", status_code=201)
async def create_appointment(
    payload: AppointmentCreate, db: Session = Depends(get_db), current_user=Depends(get_current_user)
):
    if current_user.role == "doctor":
        raise HTTPException(403, "Doctors can't book appointments — only patients or staff can.")

    if current_user.role == "patient":
        patient_id = _own_patient(db, current_user).id
    else:  # admin / staff booking on a patient's behalf
        if not payload.patient_id:
            raise HTTPException(422, "patient_id is required.")
        if not db.query(models.Patient).filter(models.Patient.id == payload.patient_id).first():
            raise HTTPException(404, "Patient not found")
        patient_id = payload.patient_id

    doctor = db.query(models.Doctor).filter(models.Doctor.id == payload.doctor_id).first()
    if not doctor:
        raise HTTPException(404, "Doctor not found")

    if _has_conflict(db, payload.doctor_id, payload.date, payload.time):
        raise HTTPException(
            409,
            f"{doctor.name} already has an appointment booked on {payload.date} at {payload.time}. "
            "Please choose a different time.",
        )

    appt = models.Appointment(
        patient_id=patient_id,
        doctor_id=payload.doctor_id,
        date=payload.date,
        time=payload.time,
        reason=payload.reason,
        status="Scheduled",
    )
    db.add(appt)
    db.commit()
    db.refresh(appt)
    enriched = appt.to_dict()

    # Targeted real-time notifications: the patient gets a confirmation, the
    # doctor gets an alert, and admin/staff get a general notice.
    patient_user_id = appt.patient.user_id if appt.patient else None
    doctor_user_id = appt.doctor.user_id if appt.doctor else None

    note = add_notification(
        db,
        f"Appointment confirmed with {enriched['doctor_name']} on {appt.date} at {appt.time}.",
        "success",
        recipient_user_id=patient_user_id,
    )
    if patient_user_id:
        await manager.send_to_users([patient_user_id], {"event": "notification", "data": note})

    if doctor_user_id:
        doc_note = add_notification(
            db,
            f"New appointment: {enriched['patient_name']} on {appt.date} at {appt.time}.",
            "info",
            recipient_user_id=doctor_user_id,
        )
        await manager.send_to_users([doctor_user_id], {"event": "notification", "data": doc_note})

    staff_note = add_notification(
        db,
        f"New appointment booked: {enriched['patient_name']} with {enriched['doctor_name']} "
        f"on {appt.date} at {appt.time}.",
        "success",
    )
    await manager.send_to_users(staff_user_ids(db), {"event": "notification", "data": staff_note})

    await manager.send_to_users(
        [patient_user_id, doctor_user_id, *staff_user_ids(db)],
        {"event": "appointment_created", "data": enriched},
    )
    return enriched


@router.put("/{appointment_id}")
async def update_appointment(
    appointment_id: int,
    payload: AppointmentUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    appt = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(404, "Appointment not found")

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}

    if current_user.role == "doctor":
        doctor = _own_doctor(db, current_user)
        if appt.doctor_id != doctor.id:
            raise HTTPException(403, "You can only update your own appointments.")
        if set(updates.keys()) - {"status"}:
            raise HTTPException(403, "Doctors can only update the appointment status.")
        if updates.get("status") not in (None, "Completed", "Cancelled"):
            raise HTTPException(400, "Doctors can only mark an appointment Completed or Cancelled.")

    elif current_user.role == "patient":
        patient = _own_patient(db, current_user)
        if appt.patient_id != patient.id:
            raise HTTPException(403, "You can only update your own appointments.")
        if updates.get("status") == "Completed":
            raise HTTPException(403, "Only the doctor can mark an appointment as completed.")

    # admin / staff: no extra restriction

    new_date = updates.get("date", appt.date)
    new_time = updates.get("time", appt.time)
    is_reschedule = "date" in updates or "time" in updates
    if is_reschedule and _has_conflict(db, appt.doctor_id, new_date, new_time, exclude_appointment_id=appt.id):
        raise HTTPException(
            409,
            f"{appt.doctor.name} already has an appointment booked on {new_date} at {new_time}. "
            "Please choose a different time.",
        )

    for key, value in updates.items():
        setattr(appt, key, value)
    db.commit()
    db.refresh(appt)
    enriched = appt.to_dict()

    patient_user_id = appt.patient.user_id if appt.patient else None
    doctor_user_id = appt.doctor.user_id if appt.doctor else None
    targets = [patient_user_id, doctor_user_id, *staff_user_ids(db)]

    if updates.get("status") == "Cancelled":
        note = add_notification(
            db, f"Appointment cancelled: {enriched['patient_name']} with {enriched['doctor_name']}.", "warning"
        )
        await manager.send_to_users(targets, {"event": "notification", "data": note})
    elif updates.get("status") == "Completed":
        note = add_notification(
            db,
            f"Your appointment with {enriched['doctor_name']} on {appt.date} is marked completed.",
            "success",
            recipient_user_id=patient_user_id,
        )
        if patient_user_id:
            await manager.send_to_users([patient_user_id], {"event": "notification", "data": note})
    elif is_reschedule:
        note = add_notification(
            db, f"Appointment rescheduled: {enriched['patient_name']} now on {appt.date} at {appt.time}.", "info"
        )
        await manager.send_to_users(targets, {"event": "notification", "data": note})

    await manager.send_to_users(targets, {"event": "appointment_updated", "data": enriched})
    return enriched


@router.delete("/{appointment_id}", status_code=204)
async def delete_appointment(
    appointment_id: int, db: Session = Depends(get_db), current_user=Depends(get_current_user)
):
    if current_user.role not in ("admin", "staff"):
        raise HTTPException(403, "Only clinic staff can delete appointments. Try cancelling instead.")

    appt = db.query(models.Appointment).filter(models.Appointment.id == appointment_id).first()
    if not appt:
        raise HTTPException(404, "Appointment not found")

    patient_user_id = appt.patient.user_id if appt.patient else None
    doctor_user_id = appt.doctor.user_id if appt.doctor else None
    targets = [patient_user_id, doctor_user_id, *staff_user_ids(db)]

    db.delete(appt)
    db.commit()
    note = add_notification(db, f"Appointment #{appointment_id} was deleted.", "warning")
    await manager.send_to_users(targets, {"event": "notification", "data": note})
    await manager.send_to_users(targets, {"event": "appointment_deleted", "data": {"id": appointment_id}})
    return None
