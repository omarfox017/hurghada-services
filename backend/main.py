
import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from supabase import create_client, Client

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_KEY = os.getenv("SUPABASE_SERVICE_KEY")

supabase: Client | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global supabase

    if SUPABASE_URL and SUPABASE_SERVICE_KEY:
        supabase = create_client(SUPABASE_URL, SUPABASE_SERVICE_KEY)

    yield


app = FastAPI(
    title="Hurghada Services API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://hurghada-services-nu.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization"],
)


class HealthResponse(BaseModel):
    status: str
    database: str


class CustomerCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    preferred_language: str = "en"
    residence_location_id: str | None = None
    telegram_user_id: int | None = None
    telegram_username: str | None = None


@app.get("/")
def home():
    return {
        "message": "Welcome to Hurghada Services API",
        "status": "running"
    }


@app.get("/health", response_model=HealthResponse)
def health():
    return HealthResponse(
        status="ok",
        database="connected" if supabase else "not_configured"
    )


@app.get("/locations")
def get_locations():
    if not supabase:
        raise HTTPException(503, "Database is not configured")

    result = (
        supabase.table("locations")
        .select("id,slug,name_en,name_ru,name_ar")
        .eq("is_active", True)
        .execute()
    )
    return result.data


@app.get("/categories")
def get_categories():
    if not supabase:
        raise HTTPException(503, "Database is not configured")

    result = (
        supabase.table("categories")
        .select("id,slug,name_en,name_ru,name_ar,sort_order")
        .eq("is_active", True)
        .order("sort_order")
        .execute()
    )
    return result.data


@app.post("/customers")
def create_customer(customer: CustomerCreate):
    if not supabase:
        raise HTTPException(503, "Database is not configured")

    data = customer.model_dump(exclude_none=True)

    try:
        if customer.telegram_user_id:
            existing = (
                supabase.table("customers")
                .select("id")
                .eq("telegram_user_id", customer.telegram_user_id)
                .execute()
            )

            if existing.data:
                return {"customer_id": existing.data[0]["id"]}

        result = (
            supabase.table("customers")
            .insert(data)
            .execute()
        )

        return {"customer_id": result.data[0]["id"]}

    except Exception:
        raise HTTPException(400, "Could not create customer")
