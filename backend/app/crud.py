from typing import Optional
from sqlalchemy.orm import Session

from . import models


def add_notification(db: Session, message: str, n_type: str = "info", recipient_user_id: Optional[int] = None) -> dict:
    """Create a notification row. `recipient_user_id=None` means it's a general
    notice (shown to admin/staff); set it to target one specific user."""
    note = models.Notification(message=message, type=n_type, recipient_user_id=recipient_user_id)
    db.add(note)
    db.commit()
    db.refresh(note)
    return note.to_dict()


def staff_user_ids(db: Session):
    """Ids of every admin/staff account, used to fan a general notice out to them."""
    users = db.query(models.User).filter(models.User.role.in_(["admin", "staff"])).all()
    return [u.id for u in users]
