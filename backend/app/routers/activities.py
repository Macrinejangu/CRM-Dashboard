from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db import get_db
from app.models.models import Activity, User

router = APIRouter(prefix="/api/activities", tags=["activities"])

VALID_TYPES = {"call", "email", "task", "note", "sms"}


@router.get("/")
def list_activities(
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    activity_type: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Activity)

    if activity_type and activity_type in VALID_TYPES:
        query = query.filter(Activity.activity_type == activity_type)

    total = query.count()
    activities = query.order_by(Activity.date_created.desc()).offset((page - 1) * page_size).limit(page_size).all()

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "results": [
            {
                "id": a.id,
                "type": a.activity_type,
                "subject": a.subject,
                "direction": a.direction,
                "status": a.status,
                "duration": a.duration,
                "assigned_to_name": a.assigned_to_name,
                "close_lead_id": a.close_lead_id,
                "lead_id": a.lead_id,
                "date_created": a.date_created.isoformat() if a.date_created else None,
            }
            for a in activities
        ],
    }
