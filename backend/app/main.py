from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.db import Base, engine
from app.routers import activities, auth, dashboard, leads, sync

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="CRM Activity Dashboard",
    description="Close CRM analytics dashboard — Ascend Growth Partners",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(leads.router)
app.include_router(activities.router)
app.include_router(sync.router)


@app.get("/health")
def health():
    return {"status": "ok"}
