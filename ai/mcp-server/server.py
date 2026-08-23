from mcp.server.fastmcp import FastMCP
from tools.food_recommender import recommend_food
from tools.culture_explorer import explore_culture
from tools.street_food_explorer import explore_street_food
from tools.translator import translate_text
from tools.city_video_fetcher import fetch_city_videos, fetch_city_reels
from tools.booking_tools import search_flights, search_hotels, booking_com_search, skyscanner_search, tripadvisor_attractions

mcp = FastMCP("Xperio AI Server")

@mcp.tool()
def find_flights(from_city: str, to_city: str, travel_date: str):
    """Search domestic flights in India between two cities for a given date."""
    return search_flights(from_city, to_city, travel_date)

@mcp.tool()
def find_hotels(city: str):
    """Explore hotel and lodging accommodations in a given Indian city."""
    return search_hotels(city)

@mcp.tool()
def get_videos(city: str):
    """Fetch high-quality curated travel and cinematic videos for a specific Indian city."""
    return fetch_city_videos(city)

@mcp.tool()
def get_reels(city: str):
    """Fetch short-form YouTube Shorts / Reels-style videos for a given Indian city."""
    return fetch_city_reels(city)

@mcp.tool()
def translate(text: str, target_language: str, source_language: str = 'auto'):
    """Translate text between English and Indian languages (Hindi, Bengali, Tamil, Telugu, etc.)"""
    return translate_text(text, target_language, source_language)

@mcp.tool()
def get_food(city: str, distance: int = 5):
    """Get curated food recommendations for a city within a given distance."""
    return recommend_food(city, distance)

@mcp.tool()
def get_culture(city: str):
    """Explore cultural highlights, monuments, and heritage of a city."""
    return explore_culture(city)

@mcp.tool()
def get_street_food(city: str, distance: int = 5):
    """Discover famous street food stalls and local flavors in a city within a given distance."""
    return explore_street_food(city, distance)

@mcp.tool()
def booking_com_hotels(destination: str, check_in: str, check_out: str, guests: int = 2):
    """Search for accommodations on Booking.com."""
    return booking_com_search(destination, check_in, check_out, guests)

@mcp.tool()
def skyscanner_flights(origin: str, destination: str, date: str):
    """Search for flights worldwide via Skyscanner."""
    return skyscanner_search(origin, destination, date)

@mcp.tool()
def tripadvisor_reviews(location: str):
    """Fetch top-rated attractions and reviews via TripAdvisor."""
    return tripadvisor_attractions(location)

if __name__ == "__main__":
    mcp.run()
