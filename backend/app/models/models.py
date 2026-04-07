from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.db import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Lead(Base):
    __tablename__ = "leads"

    id = Column(Integer, primary_key=True, index=True)
    close_id = Column(String, unique=True, index=True)
    name = Column(String)
    status = Column(String)
    status_label = Column(String)
    assigned_to = Column(String)
    assigned_to_name = Column(String)
    email = Column(String)
    phone = Column(String)
    url = Column(String)
    date_created = Column(DateTime)
    date_updated = Column(DateTime)
    synced_at = Column(DateTime, default=datetime.utcnow)

    activities = relationship("Activity", back_populates="lead")


class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    close_id = Column(String, unique=True, index=True)
    lead_id = Column(Integer, ForeignKey("leads.id"), nullable=True)
    close_lead_id = Column(String, index=True)
    activity_type = Column(String)  # call, email, task, note, sms
    direction = Column(String)      # inbound / outbound
    status = Column(String)
    subject = Column(String)
    body = Column(Text)
    duration = Column(Integer)      # seconds, for calls
    assigned_to = Column(String)
    assigned_to_name = Column(String)
    date_created = Column(DateTime)
    date_updated = Column(DateTime)
    synced_at = Column(DateTime, default=datetime.utcnow)

    lead = relationship("Lead", back_populates="activities")


class SyncLog(Base):
    __tablename__ = "sync_logs"

    id = Column(Integer, primary_key=True, index=True)
    sync_type = Column(String)       # leads, activities, full
    status = Column(String)          # running, success, error
    records_synced = Column(Integer, default=0)
    error_message = Column(Text)
    started_at = Column(DateTime, default=datetime.utcnow)
    finished_at = Column(DateTime)
