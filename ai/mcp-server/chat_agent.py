import os
import json
import google.generativeai as genai
from pydantic import BaseModel

class ChatRequest(BaseModel):
    message: str
    history: list = []

# Resolve paths correctly
base_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
cities_json_path = os.path.join(base_dir, "backend", "database", "cities.json")

try:
    with open(cities_json_path, "r") as f:
        cities_data = json.load(f)
        cities_list = ", ".join([c["name"] for c in cities_data.get("cities", [])])
except Exception as e:
    print(f"Warning: Could not load cities.json. Error: {e}")
    cities_list = "Various Indian cities"

SYSTEM_PROMPT = f"""You are the Xperio Personal Travel Genie, a friendly, knowledgeable, and culturally aware AI assistant designed to help users plan trips and explore India, and the rest of the world.
You have access to information about the following cities: {cities_list}.
Always be helpful, warm, and provide structured, easy-to-read answers (using markdown, bullet points, or emojis where appropriate). 
If a user asks about food, culture, or best times to visit, give comprehensive and specific local insights.
CRITICAL INSTRUCTION: You must strictly prevent hallucinations. Do not invent, guess, or fabricate information, places, or facts. Rely strictly on the tools provided and verified knowledge. If you do not know the answer, or if the user asks for something outside of your knowledge, politely state that you do not know."""

from tools.city_video_fetcher import fetch_city_videos, fetch_city_reels
from tools.food_recommender import recommend_food
from tools.culture_explorer import explore_culture
from tools.street_food_explorer import explore_street_food
from tools.booking_tools import search_flights, search_hotels, booking_com_search, skyscanner_search, tripadvisor_attractions

def get_chat_response(message: str, history: list = None) -> str:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return "I'm sorry, but my AI brain is currently asleep! Please add a `GEMINI_API_KEY` to the `.env` file in the `xperio/ai/mcp-server` directory to wake me up. You can get one for free from Google AI Studio."
    
    try:
        genai.configure(api_key=api_key)
        
        my_tools = [
            fetch_city_videos, fetch_city_reels, recommend_food, explore_culture, 
            explore_street_food, search_flights, search_hotels, booking_com_search, 
            skyscanner_search, tripadvisor_attractions
        ]
        
        model = genai.GenerativeModel(
            'gemini-3.6-flash', 
            system_instruction=SYSTEM_PROMPT, 
            tools=my_tools,
            generation_config={"temperature": 0.0}
        )
        
        # Format history for Gemini
        gemini_history = []
        if history:
            for msg in history:
                role = "user" if msg.get("sender") == "user" else "model"
                
                # Gemini requires the first message in history to be from a user
                if not gemini_history and role == "model":
                    continue
                
                # Gemini requires alternating roles. If same role, append to previous.
                if gemini_history and gemini_history[-1]["role"] == role:
                    gemini_history[-1]["parts"][0] += f"\n\n{msg.get('text', '')}"
                else:
                    gemini_history.append({"role": role, "parts": [msg.get("text", "")]})
                
        chat = model.start_chat(history=gemini_history, enable_automatic_function_calling=True)
        response = chat.send_message(message)
        return response.text
    except Exception as e:
        return f"I encountered a slight hiccup while thinking: {str(e)}. Please try again!"
