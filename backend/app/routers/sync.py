from fastapi import APIRouter, BackgroundTasks, Depends
from sqlalchemy.orm import Session

from app.auth.dependencies import get_current_user
from app.db import get_db
from app.models.models import User
from app.services.close_sync import full_sync, sync_activities, sync_leads

router = APIRouter(prefix="/api/sync", tags=["sync"])


def _run_full_sync(db: Session):
    full_sync(db)


@router.post("/leads")
def trigger_lead_sync(
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    background_tasks.add_task(sync_leads, db)
    return {"message": "Lead sync started"}


@router.post("/activities")
def trigger_activity_sync(
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    background_tasks.add_task(sync_activities, db)
    return {"message": "Activity sync started"}


@router.post("/full")
def trigger_full_sync(
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    background_tasks.add_task(_run_full_sync, db)
    return {"message": "Full sync started"}
