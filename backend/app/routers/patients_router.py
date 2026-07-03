from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..schemas import PatientCreate, PatientUpdate
from ..auth import get_current_user, require_roles

router = APIRouter(prefix="/api/patients", tags=["patients"])


@router.get("/me")
def get_my_patient_profile(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    patient = db.query(models.Patient).filter(models.Patient.user_id == current_user.id).first()
    if not patient:
        raise HTTPException(404, "No patient profile is linked to this account.")
    return patient.to_dict()


@router.get("")
def list_patients(
    search: Optional[str] = None,
    gender: Optional[str] = None,
    min_age: Optional[int] = None,
    max_age: Optional[int] = None,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "staff")),
):
    query = db.query(models.Patient)
    if search:
        like = f"%{search}%"
        query = query.filter(
            (models.Patient.name.ilike(like)) | (models.Patient.phone.ilike(like))
        )
    if gender:
        query = query.filter(models.Patient.gender.ilike(gender))
    if min_age is not None:
        query = query.filter(models.Patient.age >= min_age)
    if max_age is not None:
        query = query.filter(models.Patient.age <= max_age)

    patients = query.order_by(models.Patient.id.desc()).all()
    return [p.to_dict() for p in patients]


@router.post("", status_code=201)
def create_patient(
    payload: PatientCreate, db: Session = Depends(get_db), current_user=Depends(require_roles("admin", "staff"))
):
    patient = models.Patient(**payload.model_dump())
    db.add(patient)
    db.commit()
    db.refresh(patient)
    return patient.to_dict()


@router.put("/{patient_id}")
def update_patient(
    patient_id: int,
    payload: PatientUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles("admin", "staff")),
):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(404, "Patient not found")

    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    for key, value in updates.items():
        setattr(patient, key, value)

    db.commit()
    db.refresh(patient)
    return patient.to_dict()


@router.delete("/{patient_id}", status_code=204)
def delete_patient(
    patient_id: int, db: Session = Depends(get_db), current_user=Depends(require_roles("admin", "staff"))
):
    patient = db.query(models.Patient).filter(models.Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(404, "Patient not found")
    db.delete(patient)
    db.commit()
    return None
