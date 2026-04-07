from datetime import datetime, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db import get_db
from app.models.models import Activity, Lead, SyncLog, User

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats")
def get_stats(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    now = datetime.utcnow()
    week_ago = now - timedelta(days=7)
    month_ago = now - timedelta(days=30)

    total_leads = db.query(func.count(Lead.id)).scalar()
    open_leads = db.query(func.count(Lead.id)).filter(Lead.status_label.ilike("%open%")).scalar()

    calls_this_week = db.query(func.count(Activity.id)).filter(
        Activity.activity_type == "call",
        Activity.date_created >= week_ago,
    ).scalar()

    emails_this_week = db.query(func.count(Activity.id)).filter(
        Activity.activity_type == "email",
        Activity.date_created >= week_ago,
    ).scalar()

    total_activities = db.query(func.count(Activity.id)).scalar()

    last_sync = db.query(SyncLog).filter(SyncLog.status == "success").order_by(SyncLog.finished_at.desc()).first()

    return {
        "total_leads": total_leads,
        "open_leads": open_leads,
        "calls_this_week": calls_this_week,
        "emails_this_week": emails_this_week,
        "total_activities": total_activities,
        "last_synced_at": last_sync.finished_at.isoformat() if last_sync else None,
    }


@router.get("/activity-trend")
def get_activity_trend(days: int = 14, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    since = datetime.utcnow() - timedelta(days=days)

    rows = (
        db.query(
            func.date(Activity.date_created).label("day"),
            Activity.activity_type,
            func.count(Activity.id).label("count"),
        )
        .filter(Activity.date_created >= since)
        .group_by(func.date(Activity.date_created), Activity.activity_type)
        .order_by(func.date(Activity.date_created))
        .all()
    )

    result = {}
    for row in rows:
        day = str(row.day)
        if day not in result:
            result[day] = {"date": day, "call": 0, "email": 0, "task": 0, "note": 0, "sms": 0}
        result[day][row.activity_type] = row.count

    return list(result.values())


@router.get("/lead-status-breakdown")
def get_lead_status_breakdown(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rows = (
        db.query(Lead.status_label, func.count(Lead.id).label("count"))
        .group_by(Lead.status_label)
        .order_by(func.count(Lead.id).desc())
        .all()
    )
    return [{"status": r.status_label or "Unknown", "count": r.count} for r in rows]
