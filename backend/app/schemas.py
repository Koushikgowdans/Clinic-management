from typing import Optional, Literal
from pydantic import BaseModel, EmailStr, Field, field_validator, model_validator


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=72)
    role: Literal["patient", "doctor", "staff"] = "patient"

    # Required only when role == "patient" (used for booking + notifications)
    phone: Optional[str] = None
    age: Optional[int] = Field(default=None, ge=0, le=120)
    gender: Optional[str] = None

    # Required only when role == "doctor"
    specialty: Optional[str] = None

    @model_validator(mode="after")
    def validate_role_specific_fields(self):
        if self.role == "patient":
            missing = [f for f in ("phone", "age", "gender") if getattr(self, f) in (None, "")]
            if missing:
                raise ValueError(
                    "Patients must provide phone, age, and gender to sign up."
                )
        if self.role == "doctor" and not self.specialty:
            raise ValueError("Doctors must provide a specialty to sign up.")
        return self


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


class PatientCreate(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    age: int = Field(ge=0, le=120)
    gender: str
    phone: str = Field(min_length=7, max_length=15)
    email: Optional[EmailStr] = None
    address: Optional[str] = ""

    @field_validator("email", mode="before")
    @classmethod
    def blank_email_to_none(cls, v):
        """An empty/blank email field is treated as 'not provided', not an
        invalid email address, since EmailStr rejects "" outright."""
        if isinstance(v, str) and v.strip() == "":
            return None
        return v


class PatientUpdate(BaseModel):
    name: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[EmailStr] = None
    address: Optional[str] = None

    @field_validator("email", mode="before")
    @classmethod
    def blank_email_to_none(cls, v):
        if isinstance(v, str) and v.strip() == "":
            return None
        return v


class AppointmentCreate(BaseModel):
    patient_id: Optional[int] = None  # ignored/overridden server-side for patient role
    doctor_id: int
    date: str  # YYYY-MM-DD
    time: str  # HH:MM
    reason: Optional[str] = ""


class AppointmentUpdate(BaseModel):
    date: Optional[str] = None
    time: Optional[str] = None
    status: Optional[str] = None
    reason: Optional[str] = None
