import os
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import APIRouter, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import Client, create_client

supabase: Optional[Client] = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global supabase
    url = os.getenv("SUPABASE_URL")
    key = os.getenv("SUPABASE_SERVICE_KEY")
    if url and key:
        supabase = create_client(url, key)
    yield
    supabase = None


app = FastAPI(title="Hurghada Services API", version="2.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

router = APIRouter(prefix="/api")


class CustomerCreate(BaseModel):
    full_name: str
    phone: Optional[str] = None
    telegram_user_id: Optional[int] = None
    telegram_username: Optional[str] = None
    contact_method: str = "WhatsApp"
    preferred_language: str = "ar"
    residence_location_id: Optional[str] = None


class ServiceRequestCreate(BaseModel):
    customer_id: Optional[str] = None
    category_id: str
    location_id: Optional[str] = None
    details: str
    notes: Optional[str] = None
    language: Optional[str] = "ar"


def get_db() -> Client:
    if supabase is None:
        raise HTTPException(status_code=503, detail="Database not configured")
    return supabase


@router.get("/health")
def health():
    return {"status": "healthy", "version": "clean-v2.1"}


@router.get("/locations")
def list_locations():
    db = get_db()
    try:
        res = db.table("locations").select("*").eq("is_active", True).execute()
        return res.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/categories")
def list_categories():
    db = get_db()
    try:
        res = db.table("categories").select("*").eq("is_active", True).order("sort_order").execute()
        return res.data
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/customers")
def upsert_customer(payload: CustomerCreate):
    db = get_db()
    data = payload.model_dump(exclude_none=True)
    try:
        if payload.telegram_user_id is not None:
            existing = (
                db.table("customers")
                .select("id")
                .eq("telegram_user_id", payload.telegram_user_id)
                .limit(1)
                .execute()
            )
            if existing.data:
                customer_id = existing.data[0]["id"]
                res = (
                    db.table("customers")
                    .update(data)
                    .eq("id", customer_id)
                    .execute()
                )
                return {"success": True, "mode": "updated", "customer": res.data}

        res = db.table("customers").insert(data).execute()
        return {"success": True, "mode": "created", "customer": res.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/requests")
def create_service_request(payload: ServiceRequestCreate):
    db = get_db()
    data = payload.model_dump(exclude={"language"}, exclude_none=True)
    try:
        res = db.table("service_requests").insert(data).execute()
        return {"success": True, "request": res.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


app.include_router(router)
