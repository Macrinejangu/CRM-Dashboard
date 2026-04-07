from datetime import datetime
from typing import Optional

import httpx
from sqlalchemy.orm import Session

from app.config import settings
from app.models.models import Activity, Lead, SyncLog

CLOSE_BASE_URL = "https://api.close.com/api/v1"


def _headers():
    return {"Authorization": f"Basic {settings.CLOSE_API_KEY}"}


def _parse_dt(val: Optional[str]) -> Optional[datetime]:
    if not val:
        return None
    try:
        return datetime.fromisoformat(val.replace("Z", "+00:00")).replace(tzinfo=None)
    except Exception:
        return None


def sync_leads(db: Session) -> int:
    log = SyncLog(sync_type="leads", status="running")
    db.add(log)
    db.commit()

    count = 0
    skip = 0
    limit = 100

    try:
        while True:
            resp = httpx.get(
                f"{CLOSE_BASE_URL}/lead/",
                headers=_headers(),
                params={"_skip": skip, "_limit": limit},
                timeout=30,
            )
            resp.raise_for_status()
            data = resp.json()
            leads = data.get("data", [])

            if not leads:
                break

            for item in leads:
                lead = db.query(Lead).filter(Lead.close_id == item["id"]).first()
                if not lead:
                    lead = Lead(close_id=item["id"])
                    db.add(lead)

                lead.name = item.get("display_name") or item.get("name")
                lead.status = item.get("status_id")
                lead.status_label = item.get("status_label")
                lead.url = item.get("url")
                lead.date_created = _parse_dt(item.get("date_created"))
                lead.date_updated = _parse_dt(item.get("date_updated"))
                lead.synced_at = datetime.utcnow()

                contacts = item.get("contacts", [])
                if contacts:
                    c = contacts[0]
                    emails = c.get("emails", [])
                    phones = c.get("phones", [])
                    lead.email = emails[0]["email"] if emails else None
                    lead.phone = phones[0]["phone"] if phones else None

                assigned = item.get("assigned_to")
                if assigned:
                    lead.assigned_to = assigned
                    lead.assigned_to_name = item.get("assigned_to_name")

                count += 1

            db.commit()

            if not data.get("has_more"):
                break
            skip += limit

        log.status = "success"
        log.records_synced = count

    except Exception as e:
        log.status = "error"
        log.error_message = str(e)
        db.rollback()

    finally:
        log.finished_at = datetime.utcnow()
        db.add(log)
        db.commit()

    return count


def sync_activities(db: Session) -> int:
    log = SyncLog(sync_type="activities", status="running")
    db.add(log)
    db.commit()

    count = 0
    activity_types = ["call", "email", "task", "note", "sms"]

    try:
        for activity_type in activity_types:
            skip = 0
            limit = 100

            while True:
                resp = httpx.get(
                    f"{CLOSE_BASE_URL}/activity/{activity_type}/",
                    headers=_headers(),
                    params={"_skip": skip, "_limit": limit},
                    timeout=30,
                )
                resp.raise_for_status()
                data = resp.json()
                items = data.get("data", [])

                if not items:
                    break

                for item in items:
                    activity = db.query(Activity).filter(Activity.close_id == item["id"]).first()
                    if not activity:
                        activity = Activity(close_id=item["id"])
                        db.add(activity)

                    activity.activity_type = activity_type
                    activity.close_lead_id = item.get("lead_id")
                    activity.direction = item.get("direction")
                    activity.status = item.get("status")
                    activity.subject = item.get("subject") or item.get("note") or ""
                    activity.body = item.get("body") or item.get("note") or ""
                    activity.duration = item.get("duration")
                    activity.assigned_to = item.get("assigned_to")
                    activity.assigned_to_name = item.get("assigned_to_name")
                    activity.date_created = _parse_dt(item.get("date_created"))
                    activity.date_updated = _parse_dt(item.get("date_updated"))
                    activity.synced_at = datetime.utcnow()

                    # link to local lead
                    if activity.close_lead_id:
                        lead = db.query(Lead).filter(Lead.close_id == activity.close_lead_id).first()
                        if lead:
                            activity.lead_id = lead.id

                    count += 1

                db.commit()

                if not data.get("has_more"):
                    break
                skip += limit

        log.status = "success"
        log.records_synced = count

    except Exception as e:
        log.status = "error"
        log.error_message = str(e)
        db.rollback()

    finally:
        log.finished_at = datetime.utcnow()
        db.add(log)
        db.commit()

    return count


def full_sync(db: Session) -> dict:
    leads = sync_leads(db)
    activities = sync_activities(db)
    return {"leads": leads, "activities": activities}
