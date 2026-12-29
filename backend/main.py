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


app = FastAPI(
    title="Hurghada Services API",
    description="Backend API for Hurghada Services",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://hurghada-services-nu.vercel.app"],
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
    contact_method: Optional[str] = None
    preferred_language: Optional[str] = None
    prefered_language: Optional[str] = "en"
    resedince_location_id: Optional[str] = None


def get_db() -> Client:
    if supabase is None:
        raise HTTPException(
            status_code=503,
            detail="Database connection is not configured",
        )
    return supabase


@router.get("")
@router.get("/")
def home():
    return {
        "message": "Welcome to Hurghada Services API",
        "status": "running",
    }


@router.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "Hurghada Services",
    }


@router.get("/locations")
def get_locations():
    db = get_db()
    try:
        result = db.table("locations").select("*").execute()
        return result.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/categories")
def get_categories():
    db = get_db()
    try:
        result = db.table("categories").select("*").execute()
        return result.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/customers")
def create_customer(customer: CustomerCreate):
    db = get_db()
    try:
        data = customer.model_dump(exclude_none=True)
        lang_value = data.pop("preferred_language", None) or data.pop("prefered_language", "en")
        data["preferred_language"] = lang_value

        result = db.table("customers").insert(data).execute()
        return {
            "success": True,
            "customer": result.data,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


app.include_router(router)
