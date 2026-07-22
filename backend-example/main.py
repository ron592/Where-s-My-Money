"""
Minimal FastAPI stub for מַקְדָּמָה — matches docs/BACKEND.md.
This is a REFERENCE ONLY: it echoes/serves in-memory data so the frontend's
`VITE_DATA_SOURCE=api` mode has something to talk to. Not production code.

Run:
    cd backend-example
    python -m venv .venv && source .venv/bin/activate   # Windows: .venv\\Scripts\\activate
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Any, Optional
import json
import pathlib

app = FastAPI(title="Makdama API (stub)")

# In dev the Vite proxy avoids CORS, but allow localhost for direct calls too.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- in-memory store (replace with a real DB) ---------------------------------
_PROFILE: dict[str, Any] = {
    "id": "demo-dana",
    "displayName": "דנה",
    "taxYearActive": 2026,
    "businessType": "murshe",
    "creditPoints": 2.75,
    "maritalStatus": "single",
    "defaultScenario": "expected",
    "onboardingComplete": True,
    "privacy": {"localOnly": True, "cloudBackup": False, "biometricLock": False},
    "ui": {"dashboardVariant": "1a"},
}
_YEARS: dict[int, dict[str, Any]] = {}


def _load_rule_pack(year: int) -> dict[str, Any]:
    # Reuse the frontend's rule pack JSON as the single source of truth.
    path = pathlib.Path(__file__).resolve().parents[1] / "src" / "config" / "rulePacks" / f"IL-{year}.json"
    if not path.exists():
        raise HTTPException(status_code=404, detail=f"אין חבילת כללים לשנת {year}")
    return json.loads(path.read_text(encoding="utf-8"))


class CalcRequest(BaseModel):
    yearData: dict
    profile: dict
    scenario: str = "expected"
    overrides: dict = {}


@app.get("/api/profile")
def get_profile():
    return _PROFILE


@app.put("/api/profile")
def put_profile(profile: dict):
    _PROFILE.update(profile)
    return _PROFILE


@app.get("/api/tax-years/{year}")
def get_year(year: int):
    if year not in _YEARS:
        raise HTTPException(status_code=404, detail=f"לא נמצאו נתונים לשנת {year}")
    return _YEARS[year]


@app.put("/api/tax-years/{year}")
def put_year(year: int, data: dict):
    _YEARS[year] = data
    return data


@app.get("/api/rule-packs/{year}")
def get_rule_pack(year: int):
    return _load_rule_pack(year)


@app.post("/api/calculate")
def calculate(req: CalcRequest):
    # TODO: port src/engine to Python, or call it via a shared service.
    raise HTTPException(status_code=501, detail="חישוב בצד השרת טרם מומש — הלקוח מחשב מקומית")
