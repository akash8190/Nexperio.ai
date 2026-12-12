import os
import requests

GATEWAY_URL = os.getenv("GATEWAY_URL", "http://localhost:5000")

def search_flights(from_city: str, to_city: str, travel_date: str) -> dict:
    """
    Search and recommend domestic flights in India between two cities for a given date.
    
    Args:
        from_city: The origin city name (e.g., Delhi, Mumbai, Bengaluru).
        to_city: The destination city name (e.g., Jaipur, Goa, Srinagar).
        travel_date: Date of travel in YYYY-MM-DD format (e.g., 2026-07-20).
        
    Returns:
        A dict containing a list of recommended flights with airlines, durations, prices, and departures.
    """
    try:
        response = requests.get(
            f"{GATEWAY_URL}/flights/search",
            params={"from": from_city, "to": to_city, "date": travel_date},
            timeout=5
        )
        if response.status_code == 200:
            return response.json()
    except Exception as e:
        print(f"Error querying flight gateway: {e}")
        
    # Python fallback generator if API gateway is offline
    airlines = [
        {"name": "IndiGo", "code": "6E", "logo": "✈️"},
        {"name": "Air India", "code": "AI", "logo": "🇮🇳"},
        {"name": "Vistara", "code": "UK", "logo": "✨"},
        {"name": "Akasa Air", "code": "QP", "logo": "🧡"}
    ]
    flights = []
    seed = sum(ord(c) for c in (from_city + to_city + travel_date))
    for i in range(4):
        airline = airlines[(seed + i) % len(airlines)]
        dep_hour = 6 + ((seed * (i + 1)) % 16)
        price = 3500 + ((seed * (i + 2)) % 8000)
        flights.append({
            "id": f"{airline['code']}-{100 + i}",
            "airline": airline["name"],
            "code": f"{airline['code']}-{100 + i}",
            "logo": airline["logo"],
            "from": from_city.upper(),
            "to": to_city.upper(),
            "departure": f"{dep_hour:02d}:00",
            "arrival": f"{(dep_hour + 2) % 24:02d}:15",
            "duration": "2h 15m",
            "price": price,
            "stops": 0,
            "date": travel_date
        })
    return {"flights": flights}


def search_hotels(city: str) -> dict:
    """
    Search and recommend top hotels and accommodations in a specific Indian city.
    
    Args:
        city: Name of the city (e.g., Jaipur, Varanasi, Kochi).
        
    Returns:
        A dict containing a list of matching hotels with ratings, type, pricing, and key amenities.
    """
    try:
        response = requests.get(
            f"{GATEWAY_URL}/hotels/search",
            params={"city": city},
            timeout=5
        )
        if response.status_code == 200:
            return response.json()
    except Exception as e:
        print(f"Error querying hotel gateway: {e}")
        
    # Python fallback generator if API gateway is offline
    hotel_templates = [
        {"name": "Taj Palace", "rating": 4.9, "price": 15000, "type": "Luxury Hotel", "amenities": ["Spa", "Pool", "Gym"]},
        {"name": "Radisson Blu", "rating": 4.5, "price": 7500, "type": "Premium Business Hotel", "amenities": ["Free WiFi", "Gym", "Pool"]},
        {"name": "Ginger Hotel", "rating": 4.0, "price": 3500, "type": "Budget Stay", "amenities": ["Free WiFi", "AC"]},
        {"name": "Zostel Hostel", "rating": 4.6, "price": 1200, "type": "Boutique Hostel", "amenities": ["Lounge", "Free WiFi"]}
    ]
    hotels = []
    seed = sum(ord(c) for c in city)
    for idx, h in enumerate(hotel_templates):
        hotels.append({
            "id": f"{city[:3].upper()}-{100 + idx}",
            "name": f"{h['name']} {city}",
            "rating": h["rating"],
            "price": h["price"],
            "type": h["type"],
            "amenities": h["amenities"],
            "location": f"Centrally located, {city}"
        })
    return {"hotels": hotels}


def booking_com_search(destination: str, check_in: str, check_out: str, guests: int = 2) -> dict:
    """Simulate searching for accommodations on Booking.com."""
    properties = [
        {"id": "b-1", "name": f"Grand {destination} Resort & Spa", "type": "Resort", "rating": 9.2, "reviews": 1205, "price_per_night": 12500, "currency": "INR", "badge": "Genius Level 3"},
        {"id": "b-2", "name": f"Downtown {destination} Apartments", "type": "Apartment", "rating": 8.7, "reviews": 450, "price_per_night": 5500, "currency": "INR", "badge": "Great Value"},
        {"id": "b-3", "name": f"The {destination} Heritage Stay", "type": "Hotel", "rating": 9.5, "reviews": 890, "price_per_night": 8900, "currency": "INR", "badge": "Exceptional"}
    ]
    return {
        "provider": "Booking.com Mock API",
        "search_params": {"destination": destination, "check_in": check_in, "check_out": check_out, "guests": guests},
        "results": properties
    }


def skyscanner_search(origin: str, destination: str, date: str) -> dict:
    """Simulate searching for flights via Skyscanner."""
    flights = [
        {"id": "sky-1", "airline": "SkyConnect Airlines", "departure": "08:30", "arrival": "11:15", "duration": "2h 45m", "stops": "Direct", "price": 4200, "currency": "INR"},
        {"id": "sky-2", "airline": "AeroGlobal", "departure": "14:00", "arrival": "18:30", "duration": "4h 30m", "stops": "1 Stop", "price": 3100, "currency": "INR"},
        {"id": "sky-3", "airline": "SwiftAir", "departure": "21:15", "arrival": "23:50", "duration": "2h 35m", "stops": "Direct", "price": 5800, "currency": "INR"}
    ]
    return {
        "provider": "Skyscanner Mock API",
        "search_params": {"origin": origin, "destination": destination, "date": date},
        "best_flights": flights
    }


def tripadvisor_attractions(location: str) -> dict:
    """Simulate fetching top-rated attractions and reviews via TripAdvisor."""
    attractions = [
        {"id": "ta-1", "name": f"Historic {location} Fort", "category": "Historical Sites", "rating": 4.8, "reviews_count": 15420, "top_review": "An absolute must-see! The architecture is breathtaking."},
        {"id": "ta-2", "name": f"{location} Central Market", "category": "Shopping & Markets", "rating": 4.5, "reviews_count": 8300, "top_review": "Great for local souvenirs, but remember to bargain!"},
        {"id": "ta-3", "name": f"{location} Sunset Point", "category": "Nature & Parks", "rating": 4.7, "reviews_count": 5200, "top_review": "The most beautiful sunset I've ever seen. Bring a good camera."}
    ]
    return {
        "provider": "TripAdvisor Mock API",
        "location": location,
        "top_attractions": attractions
    }
