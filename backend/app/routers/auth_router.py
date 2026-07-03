from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..schemas import LoginRequest, SignupRequest, Token
from ..auth import get_user_by_email, verify_password, hash_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/signup", response_model=Token, status_code=status.HTTP_201_CREATED)
def signup(payload: SignupRequest, db: Session = Depends(get_db)):
    existing = get_user_by_email(db, payload.email)
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists.",
        )

    user = models.User(
        name=payload.name,
        email=payload.email,
        phone=payload.phone,
        password_hash=hash_password(payload.password),
        role=payload.role,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Create the linked profile the rest of the app relies on: a patient
    # account needs a Patient row to book appointments against, a doctor
    # account needs a Doctor row to be assignable to appointments.
    if payload.role == "patient":
        db.add(
            models.Patient(
                name=payload.name,
                age=payload.age,
                gender=payload.gender,
                phone=payload.phone,
                email=payload.email,
                user_id=user.id,
            )
        )
    elif payload.role == "doctor":
        db.add(
            models.Doctor(
                name=payload.name,
                specialty=payload.specialty,
                email=payload.email,
                user_id=user.id,
            )
        )
    db.commit()

    token = create_access_token({"sub": user.email})
    return {"access_token": token, "token_type": "bearer", "user": user.to_dict()}


@router.post("/login", response_model=Token)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    user = get_user_by_email(db, payload.email)
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    token = create_access_token({"sub": user.email})
    return {"access_token": token, "token_type": "bearer", "user": user.to_dict()}


@router.get("/me")
def me(current_user=Depends(get_current_user)):
    return current_user.to_dict()
