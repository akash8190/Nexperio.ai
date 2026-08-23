import os
import requests
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables (.env file is explicitly linked from the config folder)
# From /xperio/ai/mcp-server/tools/, we go up (tools) -> up (mcp-server) -> up (ai) -> up (xperio) -> config -> env -> .env
env_path = Path(__file__).resolve().parent.parent.parent.parent / 'config' / 'env' / '.env'
load_dotenv(dotenv_path=env_path)

GOOGLE_MAPS_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY")

def get_best_time_to_visit(city_name: str, lat: float) -> str:
    """A simple heuristic to estimate best time to visit based on latitude and popular Indian tourist patterns."""
    city_lower = city_name.lower()
    if any(c in city_lower for c in ["mumbai", "goa", "chennai", "kochi", "kerala", "pune"]):
        return "September to February (Pleasant & Breezy)"
    elif any(c in city_lower for c in ["delhi", "jaipur", "agra", "lucknow", "varanasi", "amritsar", "rajasthan"]):
        return "October to March (Winter & Spring)"
    elif any(c in city_lower for c in ["shimla", "manali", "srinagar", "leh", "darjeeling", "gangtok", "kashmir"]):
        return "March to June (Summer Escape)"
    elif any(c in city_lower for c in ["meghalaya", "cherrapunji", "mahabaleshwar"]):
        return "July to September (Monsoon Magic)"
    else:
        # Generic rule based on latitude (Northern hemisphere)
        if lat > 28.0:
            return "March to October" # Hills/Mountains
        elif lat > 20.0:
            return "October to March" # North/Central plains
        else:
            return "November to February" # South India / Coastal

def explore_culture(city: str) -> dict:
    """Explore cultural highlights for a given city using dynamic Google Places API or adapted fallback."""
    capitalized_city = city.strip().title()
    best_time = get_best_time_to_visit(capitalized_city, 20.0) # default lat for fallback
    
    city_lower = city.lower().strip()
    
    # Comprehensive curated data for major Indian cities with correct images
    CURATED_CITIES = {
        "delhi": [
            {
                "name": "Red Fort",
                "type": "Landmark",
                "description": "A historic fort in the city of Delhi that served as the main residence of the Mughal Emperors.",
                "rating": 4.5,
                "location": "Netaji Subhash Marg, Lal Qila, Chandni Chowk",
                "address": "Delhi, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/3/30/Red_Fort%2C_Delhi_11.jpg",
                "mapQuery": "Red Fort Delhi"
            },
            {
                "name": "Qutub Minar",
                "type": "Monument",
                "description": "A UNESCO World Heritage Site, this towering minaret is a masterpiece of Indo-Islamic architecture.",
                "rating": 4.6,
                "location": "Mehrauli",
                "address": "Delhi, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/1/15/Qutb_Minar%2C_Delhi.jpg",
                "mapQuery": "Qutub Minar Delhi"
            },
            {
                "name": "Humayun's Tomb",
                "type": "Monument",
                "description": "The spectacular mausoleum that inspired the Taj Mahal, featuring stunning Mughal architecture.",
                "rating": 4.5,
                "location": "Mathura Road, Nizamuddin East",
                "address": "Delhi, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/a/ad/Humayun%27s_Tomb_-_Delhi.jpg",
                "mapQuery": "Humayun's Tomb Delhi"
            },
            {
                "name": "India Gate",
                "type": "Landmark",
                "description": "A majestic war memorial located astride the Rajpath, especially beautiful when illuminated at night.",
                "rating": 4.6,
                "location": "Rajpath, India Gate",
                "address": "Delhi, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/0/09/India_Gate_in_New_Delhi_03-2016.jpg",
                "mapQuery": "India Gate Delhi"
            }
        ],
        "mumbai": [
            {
                "name": "Gateway of India",
                "type": "Monument",
                "description": "An arch monument built in the early 20th century, overlooking the Arabian Sea.",
                "rating": 4.6,
                "location": "Apollo Bandar, Colaba",
                "address": "Mumbai, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3a/Mumbai_03-2016_30_Gateway_of_India.jpg/800px-Mumbai_03-2016_30_Gateway_of_India.jpg",
                "mapQuery": "Gateway of India Mumbai"
            },
            {
                "name": "Chhatrapati Shivaji Maharaj Terminus",
                "type": "Landmark",
                "description": "A historic railway station and UNESCO World Heritage Site known for its Victorian Gothic architecture.",
                "rating": 4.7,
                "location": "Fort",
                "address": "Mumbai, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Flickr_-_Kiran_Jonnalagadda_-_CST_in_the_evening.jpg/800px-Flickr_-_Kiran_Jonnalagadda_-_CST_in_the_evening.jpg",
                "mapQuery": "CSMT Mumbai"
            },
            {
                "name": "Elephanta Caves",
                "type": "Monument",
                "description": "A collection of cave temples predominantly dedicated to the Hindu god Shiva, located on Elephanta Island.",
                "rating": 4.5,
                "location": "Gharapuri",
                "address": "Mumbai, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Trimurti%2C_Elephanta_Caves.jpg/800px-Trimurti%2C_Elephanta_Caves.jpg",
                "mapQuery": "Elephanta Caves Mumbai"
            },
            {
                "name": "Marine Drive",
                "type": "Nature",
                "description": "A 3.6-kilometer-long boulevard along the coast, famous for its 'Queen's Necklace' view at night.",
                "rating": 4.8,
                "location": "Netaji Subhash Chandra Bose Road",
                "address": "Mumbai, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Marine_Drive_Mumbai.jpg/800px-Marine_Drive_Mumbai.jpg",
                "mapQuery": "Marine Drive Mumbai"
            }
        ],
        "jaipur": [
            {
                "name": "Hawa Mahal",
                "type": "Landmark",
                "description": "The 'Palace of Winds', a magnificent pink sandstone palace with its iconic honeycomb facade.",
                "rating": 4.5,
                "location": "Badi Choupad, J.D.A. Market",
                "address": "Jaipur, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Hawa_Mahal%2C_Jaipur%2C_India.jpg/800px-Hawa_Mahal%2C_Jaipur%2C_India.jpg",
                "mapQuery": "Hawa Mahal Jaipur"
            },
            {
                "name": "Amer Fort",
                "type": "Monument",
                "description": "A sprawling historic hilltop fort blending Rajput and Hindu architectural styles.",
                "rating": 4.7,
                "location": "Devisnghpura, Amer",
                "address": "Jaipur, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Amer_Fort_Jaipur.jpg/800px-Amer_Fort_Jaipur.jpg",
                "mapQuery": "Amer Fort Jaipur"
            },
            {
                "name": "City Palace",
                "type": "Museum",
                "description": "A complex of courtyards, gardens and buildings right in the center of the Old City.",
                "rating": 4.5,
                "location": "Tulsi Marg, Gangori Bazaar",
                "address": "Jaipur, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/City_Palace%2C_Jaipur.jpg/800px-City_Palace%2C_Jaipur.jpg",
                "mapQuery": "City Palace Jaipur"
            }
        ],
        "agra": [
            {
                "name": "Taj Mahal",
                "type": "Monument",
                "description": "An ivory-white marble mausoleum on the right bank of the river Yamuna, a universally admired masterpiece.",
                "rating": 4.9,
                "location": "Dharmapuri, Forest Colony, Tajganj",
                "address": "Agra, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Taj_Mahal_in_March_2004.jpg/800px-Taj_Mahal_in_March_2004.jpg",
                "mapQuery": "Taj Mahal Agra"
            },
            {
                "name": "Agra Fort",
                "type": "Monument",
                "description": "A historical fort which remained the main residence of the emperors of the Mughal Dynasty.",
                "rating": 4.6,
                "location": "Agra Fort, Rakabganj",
                "address": "Agra, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Agra_Fort%2C_Agra%2C_India.jpg/800px-Agra_Fort%2C_Agra%2C_India.jpg",
                "mapQuery": "Agra Fort"
            }
        ],
        "varanasi": [
            {
                "name": "Dashashwamedh Ghat",
                "type": "Spiritual",
                "description": "The main ghat in Varanasi on the Ganga River, famous for its spectacular evening Aarti.",
                "rating": 4.7,
                "location": "Dashashwamedh Ghat Rd",
                "address": "Varanasi, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Ganga_Aarti_at_Dashashwamedh_Ghat.jpg/800px-Ganga_Aarti_at_Dashashwamedh_Ghat.jpg",
                "mapQuery": "Dashashwamedh Ghat Varanasi"
            },
            {
                "name": "Kashi Vishwanath Temple",
                "type": "Spiritual",
                "description": "One of the most famous Hindu temples dedicated to Lord Shiva, located on the western bank of the holy river Ganga.",
                "rating": 4.8,
                "location": "Lahori Tola",
                "address": "Varanasi, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Kashi_Vishwanath_Temple_Banaras.jpg/800px-Kashi_Vishwanath_Temple_Banaras.jpg",
                "mapQuery": "Kashi Vishwanath Temple Varanasi"
            }
        ],
        "kolkata": [
            {
                "name": "Victoria Memorial",
                "type": "Monument",
                "description": "A large marble building dedicated to the memory of Queen Victoria, now a museum.",
                "rating": 4.6,
                "location": "Victoria Memorial Hall, 1, Queen's Way",
                "address": "Kolkata, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/b/ba/Victoria_Memorial%2C_Kolkata%2C_India.jpg/800px-Victoria_Memorial%2C_Kolkata%2C_India.jpg",
                "mapQuery": "Victoria Memorial Kolkata"
            },
            {
                "name": "Howrah Bridge",
                "type": "Landmark",
                "description": "An iconic cantilever bridge with a suspended span over the Hooghly River.",
                "rating": 4.7,
                "location": "Howrah, Kolkata",
                "address": "Kolkata, India",
                "image": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6d/Howrah_Bridge_at_night.jpg/800px-Howrah_Bridge_at_night.jpg",
                "mapQuery": "Howrah Bridge Kolkata"
            }
        ]
    }
    
    # Check if we have curated data for the exact city
    if city_lower in CURATED_CITIES or city_lower == "new delhi":
        curated_key = "delhi" if city_lower == "new delhi" else city_lower
        fallback_response = {
            "city": f"{capitalized_city}, India",
            "best_time_to_visit": best_time,
            "highlights": CURATED_CITIES[curated_key]
        }
    else:
        # Fall back to adapting generic monuments if city not in curated list
        adapted_highlights = []
        for hl in CURATED_CITIES["delhi"][:4]:
            adapted_hl = hl.copy()
            base_name = adapted_hl['name']
            adapted_hl['location'] = f"{capitalized_city} Center"
            adapted_hl['address'] = f"{capitalized_city}, India"
            adapted_hl['mapQuery'] = f"{base_name} {capitalized_city}"
            
            adapted_hl['description'] = f"Explore {base_name}, a prominent {adapted_hl['type'].lower()} destination in {capitalized_city}."
            # Use generic unsplash image
            adapted_hl['image'] = f"https://images.unsplash.com/photo-1510525009512-ad7fc13eefab?q=80&w=800&auto=format&fit=crop"
            adapted_highlights.append(adapted_hl)
            
        fallback_response = {
            "city": f"{capitalized_city}, India",
            "best_time_to_visit": best_time,
            "highlights": adapted_highlights
        }

    if not GOOGLE_MAPS_API_KEY:
        return fallback_response
    
    try:
        # 1. Geocode the city to get Latitude and Longitude
        geocode_url = f"https://maps.googleapis.com/maps/api/geocode/json?address={city}&key={GOOGLE_MAPS_API_KEY}"
        geo_res = requests.get(geocode_url).json()
        
        if not geo_res.get('results'):
            print(f"Geocoding failed for {city}. Response: {geo_res}")
            return fallback_response
            
        location = geo_res['results'][0]['geometry']['location']
        formatted_address = geo_res['results'][0]['formatted_address']
        lat, lng = location['lat'], location['lng']
        
        # 2. Places API (Nearby Search) for cultural highlights
        radius = 10000 # 10km radius for culture by default
        types = "tourist_attraction|museum|park|place_of_worship"
        places_url = f"https://maps.googleapis.com/maps/api/place/nearbysearch/json?location={lat},{lng}&radius={radius}&type={types}&key={GOOGLE_MAPS_API_KEY}"
        places_res = requests.get(places_url).json()
        
        results = places_res.get('results', [])
        if not results:
            return fallback_response
            
        best_time_api = get_best_time_to_visit(formatted_address, lat)
        highlights = []
        
        # Take the top 10 results
        for place in results[:10]: 
            # Categorize the type based on Google tags
            place_types = place.get('types', [])
            item_type = "Landmark"
            if "museum" in place_types: item_type = "Museum"
            elif "park" in place_types: item_type = "Nature"
            elif "place_of_worship" in place_types: item_type = "Spiritual"
            elif "art_gallery" in place_types: item_type = "Art"
            
            # Fetch photo if available
            image_url = None
            photos = place.get('photos', [])
            if photos:
                photo_ref = photos[0].get('photo_reference')
                if photo_ref:
                    image_url = f"https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photo_reference={photo_ref}&key={GOOGLE_MAPS_API_KEY}"
            
            # Fallback image based on type
            if not image_url:
                image_url = f"https://images.unsplash.com/photo-1510525009512-ad7fc13eefab?q=80&w=800&auto=format&fit=crop" # Generic fallback if unsplash source is down
            
            highlights.append({
                "name": place.get('name', 'Attraction'),
                "type": item_type,
                "description": f"Explore {place.get('name')}, one of the top-rated spots in {formatted_address.split(',')[0]}.",
                "rating": place.get('rating', 4.5),
                "location": place.get('vicinity', ''),
                "address": formatted_address,
                "image": image_url,
                "mapQuery": f"{place.get('name')} {formatted_address}"
            })
            
        return {
            "city": formatted_address,
            "best_time_to_visit": best_time_api,
            "highlights": highlights
        }
    except Exception as e:
        print(f"Error fetching Google Culture data: {e}")
        return fallback_response
