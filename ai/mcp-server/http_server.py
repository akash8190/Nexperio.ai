from dotenv import load_dotenv
load_dotenv()

import time
import asyncio
from collections import defaultdict
from fastapi import FastAPI, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from tools.food_recommender import recommend_food
from tools.culture_explorer import explore_culture
from tools.street_food_explorer import explore_street_food
from tools.translator import translate_text
from tools.city_video_fetcher import fetch_city_videos, fetch_city_reels
from tools.booking_tools import search_flights, search_hotels
from chat_agent import get_chat_response, ChatRequest
from guardrails import check_input, check_output, validate_city_param, validate_date_param, validate_distance_param

# ─────────────────────────────────────────────────────────────────────────────
# Simple in-memory per-IP rate limiter for the translate endpoint
# Allows max TRANSLATE_MAX_PER_WINDOW requests per TRANSLATE_WINDOW_SECS
# ─────────────────────────────────────────────────────────────────────────────
TRANSLATE_MAX_PER_WINDOW = 4   # max requests per window
TRANSLATE_WINDOW_SECS = 10     # rolling window in seconds
_translate_log: dict[str, list[float]] = defaultdict(list)

def _check_translate_rate_limit(ip: str) -> bool:
    """Return True if the request is allowed, False if rate-limited."""
    now = time.time()
    timestamps = _translate_log[ip]
    # Prune old entries outside the window
    _translate_log[ip] = [t for t in timestamps if now - t < TRANSLATE_WINDOW_SECS]
    if len(_translate_log[ip]) >= TRANSLATE_MAX_PER_WINDOW:
        return False
    _translate_log[ip].append(now)
    return True

class TranslateRequest(BaseModel):
    text: str
    target_language: str
    source_language: str = 'auto'

app = FastAPI(title="Xperio AI Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "X-Forwarded-For"],
)

# ─────────────────────────────────────────────────────────────────────────────
# Helper: extract real client IP (works behind proxies)
# ─────────────────────────────────────────────────────────────────────────────
def _get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("X-Forwarded-For")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


# ─────────────────────────────────────────────────────────────────────────────
# Helper: validate common city + distance params
# ─────────────────────────────────────────────────────────────────────────────
def _require_valid_city(city: str):
    if not validate_city_param(city):
        raise HTTPException(
            status_code=400,
            detail="Invalid city name. Only letters, spaces, hyphens, commas, and dots are allowed (2–100 characters)."
        )

def _require_valid_distance(distance) -> int:
    if not validate_distance_param(distance):
        raise HTTPException(
            status_code=400,
            detail="Invalid distance. Must be an integer between 1 and 50."
        )
    return int(distance)


# ─────────────────────────────────────────────────────────────────────────────
# Endpoints
# ─────────────────────────────────────────────────────────────────────────────

@app.get("/get_food")
def get_food(city: str, distance: int = 5, request: Request = None):
    _require_valid_city(city)
    distance = _require_valid_distance(distance)
    return {"city": city, "food": recommend_food(city, distance)}

@app.get("/get_culture")
def get_culture(city: str, request: Request = None):
    _require_valid_city(city)
    return {"city": city, "culture": explore_culture(city)}

@app.get("/get_street_food")
def get_street_food(city: str, distance: int = 5, request: Request = None):
    _require_valid_city(city)
    distance = _require_valid_distance(distance)
    return {"city": city, "street_food": explore_street_food(city, distance)}

@app.get("/get_videos")
def get_videos(city: str, request: Request = None):
    _require_valid_city(city)
    return fetch_city_videos(city)

@app.get("/get_reels")
def get_reels(city: str, request: Request = None):
    _require_valid_city(city)
    return fetch_city_reels(city)

@app.get("/get_flights")
def get_flights(from_city: str, to_city: str, travel_date: str, request: Request = None):
    _require_valid_city(from_city)
    _require_valid_city(to_city)
    if not validate_date_param(travel_date):
        raise HTTPException(status_code=400, detail="Invalid travel_date. Use YYYY-MM-DD format.")
    return search_flights(from_city, to_city, travel_date)

@app.get("/get_hotels")
def get_hotels(city: str, request: Request = None):
    _require_valid_city(city)
    return search_hotels(city)

@app.post("/translate")
def translate(request_body: TranslateRequest, request: Request = None):
    # Validate translate input length
    if len(request_body.text) > 2000:
        raise HTTPException(status_code=400, detail="Text too long for translation. Maximum 2000 characters.")
    if not request_body.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty.")
    # Rate-limit translation requests to avoid upstream 429 errors
    ip = _get_client_ip(request) if request else "unknown"
    if not _check_translate_rate_limit(ip):
        raise HTTPException(
            status_code=429,
            detail="Too many translation requests. Please wait a few seconds and try again."
        )
    return translate_text(request_body.text, request_body.target_language, request_body.source_language)


@app.post("/chat")
async def chat(request: Request):
    """
    Guarded chat endpoint:
      1. Extract IP
      2. Run input guardrails (rate limit + injection/harm detection)
      3. Call AI model with sanitized input
      4. Run output guardrails
      5. Return safe response
    """
    ip = _get_client_ip(request)

    # Parse body manually so we can inspect before Pydantic validation
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON body.")

    raw_message = body.get("message", "")
    history = body.get("history", [])

    # ── Input Guardrails ──
    input_result = check_input(raw_message, ip=ip, endpoint="/chat")
    if not input_result.allowed:
        return JSONResponse(
            status_code=200,  # Return 200 so the frontend shows the message naturally
            content={"response": input_result.reason, "blocked": True, "category": input_result.block_category}
        )

    # Use sanitized message (HTML stripped)
    safe_message = input_result.safe_message or raw_message

    # ── AI Call ──
    chat_req = ChatRequest(message=safe_message, history=history)
    ai_response = get_chat_response(chat_req.message, chat_req.history)

    # ── Output Guardrails ──
    output_result = check_output(ai_response, ip=ip)
    if not output_result.allowed:
        return JSONResponse(
            status_code=200,
            content={"response": output_result.reason, "blocked": True, "category": output_result.block_category}
        )

    return JSONResponse(
        status_code=200,
        content={"response": output_result.safe_message or ai_response, "blocked": False}
    )


@app.get("/health")
def health():
    return {"status": "ok", "guardrails": "active"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
