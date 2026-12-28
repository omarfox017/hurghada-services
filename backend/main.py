
import os
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from supabase import create_client, Client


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
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://hurghada-services-nu.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class CustomerCreate(BaseModel):
    name: str
    phone: Optional[str] = None
    telegram_id: Optional[str] = None
    language: Optional[str] = "en"


def get_db():
    if supabase is None:
        raise HTTPException(
            status_code=503,
            detail="Database connection is not configured"
        )
    return supabase

@app.get("/api")
@app.get("/")
def home():
    return {
        "message": "Welcome to Hurghada Services API",
        "status": "running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "Hurghada Services"
    }


@app.get("/locations")
def get_locations():
    db = get_db()

    try:
        result = (
            db.table("locations")
            .select("*")
            .execute()
        )
        return result.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/categories")
def get_categories():
    db = get_db()

    try:
        result = (
            db.table("categories")
            .select("*")
            .execute()
        )
        return result.data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/customers")
def create_customer(customer: CustomerCreate):
    db = get_db()

    try:
        data = customer.model_dump(exclude_none=True)

        result = (
            db.table("customers")
            .insert(data)
            .execute()
        )

        return {
            "success": True,
            "customer": result.data
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
