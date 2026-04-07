from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db import get_db
from app.models.models import Lead, User

router = APIRouter(prefix="/api/leads", tags=["leads"])


@router.get("/")
def list_leads(
    page: int = Query(1, ge=1),
    page_size: int = Query(25, ge=1, le=100),
    status: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Lead)

    if status:
        query = query.filter(Lead.status_label.ilike(f"%{status}%"))
    if search:
        query = query.filter(Lead.name.ilike(f"%{search}%"))

    total = query.count()
    leads = query.order_by(Lead.date_updated.desc()).offset((page - 1) * page_size).limit(page_size).all()

    return {
        "total": total,
        "page": page,
        "page_size": page_size,
        "results": [
            {
                "id": l.id,
                "close_id": l.close_id,
                "name": l.name,
                "status": l.status_label,
                "email": l.email,
                "phone": l.phone,
                "assigned_to_name": l.assigned_to_name,
                "date_updated": l.date_updated.isoformat() if l.date_updated else None,
                "date_created": l.date_created.isoformat() if l.date_created else None,
            }
            for l in leads
        ],
    }


@router.get("/{lead_id}")
def get_lead(lead_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    lead = db.query(Lead).filter(Lead.id == lead_id).first()
    if not lead:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Lead not found")

    activities = sorted(lead.activities, key=lambda a: a.date_created or "", reverse=True)[:20]

    return {
        "id": lead.id,
        "close_id": lead.close_id,
        "name": lead.name,
        "status": lead.status_label,
        "email": lead.email,
        "phone": lead.phone,
        "assigned_to_name": lead.assigned_to_name,
        "date_created": lead.date_created.isoformat() if lead.date_created else None,
        "date_updated": lead.date_updated.isoformat() if lead.date_updated else None,
        "recent_activities": [
            {
                "id": a.id,
                "type": a.activity_type,
                "subject": a.subject,
                "direction": a.direction,
                "status": a.status,
                "date_created": a.date_created.isoformat() if a.date_created else None,
            }
            for a in activities
        ],
    }
