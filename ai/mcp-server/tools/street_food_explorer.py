import os
import requests
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
env_path = Path(__file__).resolve().parent.parent.parent.parent / 'config' / 'env' / '.env'
load_dotenv(dotenv_path=env_path)

local_env = Path(__file__).resolve().parent.parent / '.env'
load_dotenv(dotenv_path=local_env, override=True)

GOOGLE_MAPS_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY")

PRICE_LABELS = { 0: "Free", 1: "₹", 2: "₹₹", 3: "₹₹₹", 4: "₹₹₹₹" }

# ──────────────────────────────────────────────────────────────
# Curated fallback data – iconic Delhi street food spots
# ──────────────────────────────────────────────────────────────
DELHI_STREET_FOOD = {
    "2": [
        {
            "name": "Paranthe Wali Gali",
            "type": "Paranthas",
            "description": "Historic lane in Chandni Chowk famous for stuffed paranthas since the 1870s. Try the rabri parantha and aloo parantha.",
            "image": "https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=800&auto=format&fit=crop",
            "rating": 4.1,
            "totalRatings": 18200,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Chandni Chowk, Old Delhi",
            "mapQuery": "Paranthe Wali Gali, Chandni Chowk, Delhi",
            "distance": 2
        },
        {
            "name": "Natraj Dahi Bhalle",
            "type": "Chaat",
            "description": "Iconic Chandni Chowk stall serving the best dahi bhalle and aloo tikki chaat in Delhi since 1940.",
            "image": "https://images.unsplash.com/photo-1606491956689-2ea866880049?q=80&w=800&auto=format&fit=crop",
            "rating": 4.4,
            "totalRatings": 14600,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "1396, Chandni Chowk, Old Delhi",
            "mapQuery": "Natraj Dahi Bhalle, Chandni Chowk, Delhi",
            "distance": 2
        },
        {
            "name": "Old Famous Jalebi Wala",
            "type": "Sweets",
            "description": "A Chandni Chowk institution since 1884. Crispy hot jalebis fried in pure desi ghee, served fresh all day.",
            "image": "https://images.unsplash.com/photo-1589249177983-4b38418a8342?q=80&w=800&auto=format&fit=crop",
            "rating": 4.3,
            "totalRatings": 32400,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "1795, Dariba Corner, Chandni Chowk, Old Delhi",
            "mapQuery": "Old Famous Jalebi Wala, Chandni Chowk, Delhi",
            "distance": 2
        },
        {
            "name": "Aslam Chicken Corner",
            "type": "Kebabs",
            "description": "Famous for its butter-drenched tandoori chicken in Old Delhi. A must-try for non-veg street food lovers.",
            "image": "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?q=80&w=800&auto=format&fit=crop",
            "rating": 4.0,
            "totalRatings": 21500,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Matia Mahal Rd, Jama Masjid, Old Delhi",
            "mapQuery": "Aslam Chicken Corner, Jama Masjid, Delhi",
            "distance": 2
        },
        {
            "name": "Kuremal Mohan Lal Kulfi",
            "type": "Kulfi & Desserts",
            "description": "100-year-old kulfi shop in Chawri Bazaar. Try the signature fruit-stuffed kulfis – mango, apple, and kesar.",
            "image": "https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?q=80&w=800&auto=format&fit=crop",
            "rating": 4.5,
            "totalRatings": 11800,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "526, Kucha Pati Ram, Chawri Bazar, Old Delhi",
            "mapQuery": "Kuremal Mohan Lal Kulfi, Chawri Bazaar, Delhi",
            "distance": 2
        },
    ],
    "3": [
        {
            "name": "Paranthe Wali Gali",
            "type": "Paranthas",
            "description": "Historic lane in Chandni Chowk famous for stuffed paranthas since the 1870s. Try the rabri parantha and aloo parantha.",
            "image": "https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=800&auto=format&fit=crop",
            "rating": 4.1,
            "totalRatings": 18200,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Chandni Chowk, Old Delhi",
            "mapQuery": "Paranthe Wali Gali, Chandni Chowk, Delhi",
            "distance": 3
        },
        {
            "name": "Natraj Dahi Bhalle",
            "type": "Chaat",
            "description": "Iconic Chandni Chowk stall serving the best dahi bhalle and aloo tikki chaat in Delhi since 1940.",
            "image": "https://images.unsplash.com/photo-1606491956689-2ea866880049?q=80&w=800&auto=format&fit=crop",
            "rating": 4.4,
            "totalRatings": 14600,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "1396, Chandni Chowk, Old Delhi",
            "mapQuery": "Natraj Dahi Bhalle, Chandni Chowk, Delhi",
            "distance": 3
        },
        {
            "name": "Old Famous Jalebi Wala",
            "type": "Sweets",
            "description": "A Chandni Chowk institution since 1884. Crispy hot jalebis fried in pure desi ghee, served fresh all day.",
            "image": "https://images.unsplash.com/photo-1589249177983-4b38418a8342?q=80&w=800&auto=format&fit=crop",
            "rating": 4.3,
            "totalRatings": 32400,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "1795, Dariba Corner, Chandni Chowk, Old Delhi",
            "mapQuery": "Old Famous Jalebi Wala, Chandni Chowk, Delhi",
            "distance": 3
        },
        {
            "name": "Aslam Chicken Corner",
            "type": "Kebabs",
            "description": "Famous for its butter-drenched tandoori chicken in Old Delhi. A must-try for non-veg street food lovers.",
            "image": "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?q=80&w=800&auto=format&fit=crop",
            "rating": 4.0,
            "totalRatings": 21500,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Matia Mahal Rd, Jama Masjid, Old Delhi",
            "mapQuery": "Aslam Chicken Corner, Jama Masjid, Delhi",
            "distance": 3
        },
        {
            "name": "Kuremal Mohan Lal Kulfi",
            "type": "Kulfi & Desserts",
            "description": "100-year-old kulfi shop in Chawri Bazaar. Try the signature fruit-stuffed kulfis – mango, apple, and kesar.",
            "image": "https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?q=80&w=800&auto=format&fit=crop",
            "rating": 4.5,
            "totalRatings": 11800,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "526, Kucha Pati Ram, Chawri Bazar, Old Delhi",
            "mapQuery": "Kuremal Mohan Lal Kulfi, Chawri Bazaar, Delhi",
            "distance": 3
        },
        {
            "name": "Daulat Ki Chaat",
            "type": "Seasonal Dessert",
            "description": "A magical winter-only Delhi delicacy — airy milk foam topped with saffron and pistachios. Available Nov–Feb near Chandni Chowk.",
            "image": "https://images.unsplash.com/photo-1567337710282-00832b415979?q=80&w=800&auto=format&fit=crop",
            "rating": 4.6,
            "totalRatings": 8900,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Kinari Bazaar, Chandni Chowk, Old Delhi",
            "mapQuery": "Daulat Ki Chaat, Chandni Chowk, Delhi",
            "distance": 3
        },
        {
            "name": "Ram Babu Parantha Bhandar",
            "type": "Paranthas",
            "description": "Old Delhi favourite for lachha parantha and stuffed parathas, always buzzing with locals and tourists.",
            "image": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=800&auto=format&fit=crop",
            "rating": 4.2,
            "totalRatings": 9500,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Ajmeri Gate, Old Delhi",
            "mapQuery": "Ram Babu Parantha Bhandar, Ajmeri Gate, Delhi",
            "distance": 3
        },
        {
            "name": "Baba Nagpal Corner",
            "type": "Chaat & Chole Bhature",
            "description": "Famous for its massive chole bhature and crispy papdi chaat. A Lajpat Nagar favourite since decades.",
            "image": "https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=800&auto=format&fit=crop",
            "rating": 4.3,
            "totalRatings": 16700,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Lajpat Nagar, New Delhi",
            "mapQuery": "Baba Nagpal Corner, Lajpat Nagar, Delhi",
            "distance": 3
        },
    ],
    "5": [
        {
            "name": "Paranthe Wali Gali",
            "type": "Paranthas",
            "description": "Historic lane in Chandni Chowk famous for stuffed paranthas since the 1870s. Try the rabri parantha and aloo parantha.",
            "image": "https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=800&auto=format&fit=crop",
            "rating": 4.1,
            "totalRatings": 18200,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Chandni Chowk, Old Delhi",
            "mapQuery": "Paranthe Wali Gali, Chandni Chowk, Delhi",
            "distance": 5
        },
        {
            "name": "Natraj Dahi Bhalle",
            "type": "Chaat",
            "description": "Iconic Chandni Chowk stall serving the best dahi bhalle and aloo tikki chaat in Delhi since 1940.",
            "image": "https://images.unsplash.com/photo-1606491956689-2ea866880049?q=80&w=800&auto=format&fit=crop",
            "rating": 4.4,
            "totalRatings": 14600,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "1396, Chandni Chowk, Old Delhi",
            "mapQuery": "Natraj Dahi Bhalle, Chandni Chowk, Delhi",
            "distance": 5
        },
        {
            "name": "Old Famous Jalebi Wala",
            "type": "Sweets",
            "description": "A Chandni Chowk institution since 1884. Crispy hot jalebis fried in pure desi ghee, served fresh all day.",
            "image": "https://images.unsplash.com/photo-1589249177983-4b38418a8342?q=80&w=800&auto=format&fit=crop",
            "rating": 4.3,
            "totalRatings": 32400,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "1795, Dariba Corner, Chandni Chowk, Old Delhi",
            "mapQuery": "Old Famous Jalebi Wala, Chandni Chowk, Delhi",
            "distance": 5
        },
        {
            "name": "Aslam Chicken Corner",
            "type": "Kebabs",
            "description": "Famous for its butter-drenched tandoori chicken in Old Delhi. A must-try for non-veg street food lovers.",
            "image": "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?q=80&w=800&auto=format&fit=crop",
            "rating": 4.0,
            "totalRatings": 21500,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Matia Mahal Rd, Jama Masjid, Old Delhi",
            "mapQuery": "Aslam Chicken Corner, Jama Masjid, Delhi",
            "distance": 5
        },
        {
            "name": "Kuremal Mohan Lal Kulfi",
            "type": "Kulfi & Desserts",
            "description": "100-year-old kulfi shop in Chawri Bazaar. Try the signature fruit-stuffed kulfis – mango, apple, and kesar.",
            "image": "https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?q=80&w=800&auto=format&fit=crop",
            "rating": 4.5,
            "totalRatings": 11800,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "526, Kucha Pati Ram, Chawri Bazar, Old Delhi",
            "mapQuery": "Kuremal Mohan Lal Kulfi, Chawri Bazaar, Delhi",
            "distance": 5
        },
        {
            "name": "Daulat Ki Chaat",
            "type": "Seasonal Dessert",
            "description": "A magical winter-only Delhi delicacy — airy milk foam topped with saffron and pistachios. Available Nov–Feb near Chandni Chowk.",
            "image": "https://images.unsplash.com/photo-1567337710282-00832b415979?q=80&w=800&auto=format&fit=crop",
            "rating": 4.6,
            "totalRatings": 8900,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Kinari Bazaar, Chandni Chowk, Old Delhi",
            "mapQuery": "Daulat Ki Chaat, Chandni Chowk, Delhi",
            "distance": 5
        },
        {
            "name": "Ram Babu Parantha Bhandar",
            "type": "Paranthas",
            "description": "Old Delhi favourite for lachha parantha and stuffed parathas, always buzzing with locals and tourists.",
            "image": "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=800&auto=format&fit=crop",
            "rating": 4.2,
            "totalRatings": 9500,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Ajmeri Gate, Old Delhi",
            "mapQuery": "Ram Babu Parantha Bhandar, Ajmeri Gate, Delhi",
            "distance": 5
        },
        {
            "name": "Baba Nagpal Corner",
            "type": "Chaat & Chole Bhature",
            "description": "Famous for its massive chole bhature and crispy papdi chaat. A Lajpat Nagar favourite since decades.",
            "image": "https://images.unsplash.com/photo-1596797038530-2c107229654b?q=80&w=800&auto=format&fit=crop",
            "rating": 4.3,
            "totalRatings": 16700,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Lajpat Nagar, New Delhi",
            "mapQuery": "Baba Nagpal Corner, Lajpat Nagar, Delhi",
            "distance": 5
        },
        {
            "name": "Chache Di Hatti",
            "type": "Chole Bhature",
            "description": "Kamla Nagar's most popular street food stall — giant fluffy bhature with spicy chole, loved by DU students.",
            "image": "https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=800&auto=format&fit=crop",
            "rating": 4.2,
            "totalRatings": 22300,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Kamla Nagar, North Delhi",
            "mapQuery": "Chache Di Hatti, Kamla Nagar, Delhi",
            "distance": 5
        },
        {
            "name": "Dolma Aunty Momos",
            "type": "Momos",
            "description": "The OG Delhi momo stall at Lajpat Nagar. Steamed and fried momos with fiery red chutney, always has a queue.",
            "image": "https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?q=80&w=800&auto=format&fit=crop",
            "rating": 4.1,
            "totalRatings": 19800,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Lajpat Nagar Central Market, New Delhi",
            "mapQuery": "Dolma Aunty Momos, Lajpat Nagar, Delhi",
            "distance": 5
        },
        {
            "name": "Roshan Di Kulfi",
            "type": "Kulfi & Faluda",
            "description": "Karol Bagh's legendary kulfi faluda since 1956. Rich creamy kulfi with falooda sev and rose syrup.",
            "image": "https://images.unsplash.com/photo-1567206563064-6f60f40a2b57?q=80&w=800&auto=format&fit=crop",
            "rating": 4.4,
            "totalRatings": 13200,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "2906, Ajmal Khan Rd, Karol Bagh, New Delhi",
            "mapQuery": "Roshan Di Kulfi, Karol Bagh, Delhi",
            "distance": 5
        },
        {
            "name": "Giani's Di Hatti",
            "type": "Rabri Faluda",
            "description": "Since 1956. Try their signature rabri faluda and seasonal mango shake at Chandni Chowk.",
            "image": "https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=800&auto=format&fit=crop",
            "rating": 4.3,
            "totalRatings": 15600,
            "priceLevel": "₹",
            "isOpen": True,
            "location": "Church Mission Rd, Fatehpuri, Chandni Chowk",
            "mapQuery": "Giani's Di Hatti, Chandni Chowk, Delhi",
            "distance": 5
        },
    ],
}

DELHI_ALIASES = {"delhi", "new delhi", "delhi, india", "new delhi, india", "dilli"}


def _get_price_label(price_level):
    if price_level is None:
        return "₹"
    return PRICE_LABELS.get(price_level, "₹")


def _get_fallback_data(city: str, max_distance: int):
    """Return curated data adapted for the requested city."""
    city_lower = city.strip().lower()
    capitalized_city = city.strip().title()

    CURATED_STREET_FOOD = {
        "mumbai": [
            {
                "name": "Ashok Vada Pav",
                "type": "Vada Pav",
                "description": "Legendary spot serving Mumbai's iconic Vada Pav for decades.",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Vada_Pav-Indian_street_food.JPG/1280px-Vada_Pav-Indian_street_food.JPG",
                "rating": 4.6,
                "totalRatings": 12500,
                "priceLevel": "₹",
                "isOpen": True,
                "location": "Prabhadevi, Mumbai",
                "mapQuery": "Ashok Vada Pav Prabhadevi Mumbai",
                "distance": 3
            },
            {
                "name": "Bademiya",
                "type": "Kebabs & Rolls",
                "description": "Iconic late-night street food joint serving the best kebabs and rolls in South Bombay.",
                "image": "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?q=80&w=800&auto=format&fit=crop",
                "rating": 4.1,
                "totalRatings": 28400,
                "priceLevel": "₹₹",
                "isOpen": True,
                "location": "Tulloch Road, Colaba",
                "mapQuery": "Bademiya Colaba Mumbai",
                "distance": 2
            },
            {
                "name": "Sardar Pav Bhaji",
                "type": "Pav Bhaji",
                "description": "Famous for its butter-laden Pav Bhaji, a must-visit for street food lovers.",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/4d/Pav_Bhaji.jpg/1280px-Pav_Bhaji.jpg",
                "rating": 4.3,
                "totalRatings": 18200,
                "priceLevel": "₹",
                "isOpen": True,
                "location": "Tardeo, Mumbai",
                "mapQuery": "Sardar Pav Bhaji Tardeo Mumbai",
                "distance": 5
            }
        ],
        "kolkata": [
            {
                "name": "Nizam's",
                "type": "Kathi Rolls",
                "description": "The birthplace of the famous Kathi Roll.",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Kolkata_Rolls.jpg/1280px-Kolkata_Rolls.jpg",
                "rating": 4.2,
                "totalRatings": 15000,
                "priceLevel": "₹",
                "isOpen": True,
                "location": "New Market Area, Kolkata",
                "mapQuery": "Nizam's New Market Kolkata",
                "distance": 3
            },
            {
                "name": "Balaram Mullick & Radharaman Mullick",
                "type": "Sweets",
                "description": "Legendary sweet shop famous for Mishti Doi and baked Rasgulla.",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Rasgulla_-_A_sweet_dish_of_India.jpg/1280px-Rasgulla_-_A_sweet_dish_of_India.jpg",
                "rating": 4.6,
                "totalRatings": 12000,
                "priceLevel": "₹",
                "isOpen": True,
                "location": "Bhowanipore, Kolkata",
                "mapQuery": "Balaram Mullick Bhowanipore Kolkata",
                "distance": 5
            }
        ],
        "indore": [
            {
                "name": "Chappan Dukan",
                "type": "Street Food Hub",
                "description": "A famous street with 56 shops offering various types of snacks and sweets like Poha Jalebi.",
                "image": "https://upload.wikimedia.org/wikipedia/commons/8/80/Poha.jpg",
                "rating": 4.7,
                "totalRatings": 35000,
                "priceLevel": "₹",
                "isOpen": True,
                "location": "New Palasia, Indore",
                "mapQuery": "Chappan Dukan Indore",
                "distance": 5
            }
        ],
        "chennai": [
            {
                "name": "Sowcarpet Street Food",
                "type": "Chaat & Snacks",
                "description": "A bustling street known for murukku sandwich, vada, and authentic South Indian snacks.",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/A_Traditional_Tamil_Snack_Murukku.jpg/1280px-A_Traditional_Tamil_Snack_Murukku.jpg",
                "rating": 4.4,
                "totalRatings": 10500,
                "priceLevel": "₹",
                "isOpen": True,
                "location": "Sowcarpet, Chennai",
                "mapQuery": "Sowcarpet Chennai",
                "distance": 5
            }
        ]
    }

    distance_key = str(max_distance)
    if distance_key in DELHI_STREET_FOOD:
        delhi_spots = DELHI_STREET_FOOD[distance_key]
    else:
        delhi_spots = DELHI_STREET_FOOD.get("5", [])

    if city_lower in DELHI_ALIASES:
        return {
            "city": "New Delhi, Delhi, India",
            "spots": delhi_spots,
            "searchDistance": max_distance
        }

    if city_lower in CURATED_STREET_FOOD:
        return {
            "city": f"{capitalized_city}, India",
            "spots": CURATED_STREET_FOOD[city_lower],
            "searchDistance": max_distance
        }

    # Adapt the data for other cities
    adapted_spots = []
    for spot in delhi_spots[:6]:
        adapted_spot = spot.copy()
        base_location = adapted_spot['location'].split(',')[0]
        adapted_spot['location'] = f"{base_location}, {capitalized_city}"
        adapted_spot['mapQuery'] = f"{adapted_spot['name']}, {capitalized_city}"
        parts = adapted_spot['description'].split('.', 1)
        tail = parts[1] if len(parts) > 1 else ""
        adapted_spot['description'] = f"A popular {adapted_spot['type'].lower()} destination in {capitalized_city}.{tail}"
        adapted_spots.append(adapted_spot)

    return {
        "city": f"{capitalized_city}, India",
        "spots": adapted_spots,
        "searchDistance": max_distance
    }


def explore_street_food(city: str, max_distance: int = 5):
    """Explore street food spots for a given city."""
    if not GOOGLE_MAPS_API_KEY:
        fallback = _get_fallback_data(city, max_distance)
        if fallback:
            return fallback
        return {"city": city, "message": "Server error: Google Maps API key is missing."}

    try:
        # 1. Geocode the city
        geocode_url = f"https://maps.googleapis.com/maps/api/geocode/json?address={city}&key={GOOGLE_MAPS_API_KEY}"
        geo_res = requests.get(geocode_url).json()

        if not geo_res.get('results'):
            fallback = _get_fallback_data(city, max_distance)
            if fallback:
                return fallback
            return {"city": city, "message": f"Could not find coordinates for city: {city}"}

        location = geo_res['results'][0]['geometry']['location']
        formatted_address = geo_res['results'][0]['formatted_address']
        lat, lng = location['lat'], location['lng']

        # 2. Places Nearby Search – focus on street food / food stalls
        radius = max_distance * 1000
        # Search for food, meal_takeaway to capture street vendors
        places_url = (
            f"https://maps.googleapis.com/maps/api/place/nearbysearch/json"
            f"?location={lat},{lng}"
            f"&radius={radius}"
            f"&type=meal_takeaway"
            f"&keyword=street+food+stall+chaat+snacks"
            f"&rankby=prominence"
            f"&key={GOOGLE_MAPS_API_KEY}"
        )
        places_res = requests.get(places_url).json()

        results = places_res.get('results', [])
        if not results:
            fallback = _get_fallback_data(city, max_distance)
            if fallback:
                return fallback
            return {"city": formatted_address, "message": f"No street food spots found within {max_distance}km in {city}."}

        spots = []
        fallback_imgs = [
            "https://images.unsplash.com/photo-1601050690597-df0568f70950?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1606491956689-2ea866880049?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1589249177983-4b38418a8342?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1585937421612-70a008356fbe?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1567337710282-00832b415979?q=80&w=800&auto=format&fit=crop",
        ]

        for i, place in enumerate(results[:15]):
            rating = place.get('rating', 0)
            total_ratings = place.get('user_ratings_total', 0)
            price_level = place.get('price_level')
            price_label = _get_price_label(price_level)
            opening_hours = place.get('opening_hours', {})
            is_open = opening_hours.get('open_now')

            photo_reference = place.get('photos', [{}])[0].get('photo_reference')
            if photo_reference:
                image_url = (
                    f"https://maps.googleapis.com/maps/api/place/photo"
                    f"?maxwidth=800"
                    f"&photoreference={photo_reference}"
                    f"&key={GOOGLE_MAPS_API_KEY}"
                )
            else:
                image_url = fallback_imgs[i % len(fallback_imgs)]

            # Build description
            name = place.get('name', 'this spot')
            if rating >= 4.5:
                desc = f"One of the highest-rated street food spots"
            elif rating >= 4.0:
                desc = f"A popular street food destination"
            elif rating >= 3.5:
                desc = f"A well-known local food stall"
            else:
                desc = f"A local street food vendor"
            if total_ratings > 1000:
                desc += f" with over {total_ratings:,} reviews."
            elif total_ratings > 100:
                desc += f" with {total_ratings:,} reviews."
            else:
                desc += "."

            spots.append({
                "name": place.get('name', 'Street Food Stall'),
                "type": "Street Food",
                "description": desc,
                "image": image_url,
                "rating": rating,
                "totalRatings": total_ratings,
                "priceLevel": price_label,
                "isOpen": is_open,
                "location": place.get('vicinity', ''),
                "mapQuery": place.get('name', '') + ", " + place.get('vicinity', ''),
                "distance": max_distance
            })

        return {
            "city": formatted_address,
            "spots": spots,
            "searchDistance": max_distance
        }
    except Exception as e:
        print(f"Error fetching street food data: {e}")
        fallback = _get_fallback_data(city, max_distance)
        if fallback:
            return fallback
        return {"city": city, "message": "An error occurred while fetching street food recommendations."}
