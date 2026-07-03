from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..auth import get_current_user

router = APIRouter(prefix="/api/doctors", tags=["doctors"])


@router.get("/me")
def get_my_doctor_profile(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    doctor = db.query(models.Doctor).filter(models.Doctor.user_id == current_user.id).first()
    if not doctor:
        raise HTTPException(404, "No doctor profile is linked to this account.")
    return doctor.to_dict()


@router.get("")
def list_doctors(db: Session = Depends(get_db), current_user=Depends(get_current_user)):
    # Any authenticated user can see the doctor list (patients need it to book).
    doctors = db.query(models.Doctor).order_by(models.Doctor.id).all()
    return [d.to_dict() for d in doctors]
