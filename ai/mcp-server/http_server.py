from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from tools.food_recommender import recommend_food
from tools.culture_explorer import explore_culture
from tools.street_food_explorer import explore_street_food
from tools.translator import translate_text
from tools.city_video_fetcher import fetch_city_videos, fetch_city_reels
from tools.booking_tools import search_flights, search_hotels
from chat_agent import get_chat_response, ChatRequest

class TranslateRequest(BaseModel):
    text: str
    target_language: str
    source_language: str = 'auto'

app = FastAPI(title="Xperio AI Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/get_food")
def get_food(city: str, distance: int = 5):
    return {"city": city, "food": recommend_food(city, distance)}

@app.get("/get_culture")
def get_culture(city: str):
    return {"city": city, "culture": explore_culture(city)}

@app.get("/get_street_food")
def get_street_food(city: str, distance: int = 5):
    return {"city": city, "street_food": explore_street_food(city, distance)}

@app.get("/get_videos")
def get_videos(city: str):
    return fetch_city_videos(city)

@app.get("/get_reels")
def get_reels(city: str):
    return fetch_city_reels(city)

@app.get("/get_flights")
def get_flights(from_city: str, to_city: str, travel_date: str):
    return search_flights(from_city, to_city, travel_date)

@app.get("/get_hotels")
def get_hotels(city: str):
    return search_hotels(city)

@app.post("/translate")
def translate(request: TranslateRequest):
    return translate_text(request.text, request.target_language, request.source_language)

@app.post("/chat")
def chat(request: ChatRequest):
    response = get_chat_response(request.message, request.history)
    return {"response": response}

@app.get("/health")
def health():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
