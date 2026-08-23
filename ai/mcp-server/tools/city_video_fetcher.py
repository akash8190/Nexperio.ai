import os
import requests
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
env_path = Path(__file__).resolve().parent.parent.parent.parent / 'config' / 'env' / '.env'
load_dotenv(dotenv_path=env_path)

GOOGLE_API_KEY = os.getenv("GOOGLE_MAPS_API_KEY")

YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"
YOUTUBE_VIDEOS_URL = "https://www.googleapis.com/youtube/v3/videos"


def _search_youtube(query: str, max_results: int = 6, video_type: str = "any", duration: str = "any") -> list:
    """Search YouTube for videos matching a query."""
    if not GOOGLE_API_KEY:
        return []

    params = {
        "part": "snippet",
        "q": query,
        "type": "video",
        "maxResults": max_results,
        "key": GOOGLE_API_KEY,
        "videoEmbeddable": "true",
        "order": "relevance",
        "regionCode": "IN",
        "relevanceLanguage": "en",
    }

    if duration != "any":
        params["videoDuration"] = duration  # "short" for <4min, "medium" 4-20min, "long" >20min

    try:
        res = requests.get(YOUTUBE_SEARCH_URL, params=params, timeout=10)
        data = res.json()

        if "items" not in data:
            print(f"YouTube API error: {data}")
            return []

        video_ids = [item["id"]["videoId"] for item in data["items"]]

        # Fetch video statistics (views, likes) for richer data
        stats_params = {
            "part": "statistics,contentDetails",
            "id": ",".join(video_ids),
            "key": GOOGLE_API_KEY,
        }
        stats_res = requests.get(YOUTUBE_VIDEOS_URL, params=stats_params, timeout=10)
        stats_data = stats_res.json()
        stats_map = {}
        for item in stats_data.get("items", []):
            stats_map[item["id"]] = {
                "views": int(item["statistics"].get("viewCount", 0)),
                "likes": int(item["statistics"].get("likeCount", 0)),
                "duration": item["contentDetails"].get("duration", ""),
            }

        videos = []
        for item in data["items"]:
            vid_id = item["id"]["videoId"]
            snippet = item["snippet"]
            stat = stats_map.get(vid_id, {})
            videos.append({
                "videoId": vid_id,
                "title": snippet.get("title", ""),
                "description": snippet.get("description", "")[:200],
                "thumbnail": snippet["thumbnails"].get("high", snippet["thumbnails"].get("default", {})).get("url", ""),
                "channelTitle": snippet.get("channelTitle", ""),
                "publishedAt": snippet.get("publishedAt", ""),
                "views": stat.get("views", 0),
                "likes": stat.get("likes", 0),
                "duration": stat.get("duration", ""),
            })

        return videos

    except Exception as e:
        print(f"YouTube search error: {e}")
        return []


def fetch_city_videos(city: str) -> dict:
    """
    Fetches real YouTube travel/cinematic videos for a given Indian city.
    """
    # Search for high-quality cinematic travel videos
    query = f"{city} India travel cinematic 4K"
    videos = _search_youtube(query, max_results=8, duration="medium")

    if not videos:
        # Fallback: try a simpler query
        videos = _search_youtube(f"{city} India tourism", max_results=8)

    return {
        "city": city.title(),
        "videos": videos,
        "status": "success" if videos else "no_results",
    }


def fetch_city_reels(city: str) -> dict:
    """
    Fetches short-form YouTube Shorts / Reels-style videos for a given Indian city.
    Short videos are under 4 minutes (YouTube "short" duration filter).
    """
    query = f"{city} India shorts travel reels"
    reels = _search_youtube(query, max_results=10, duration="short")

    if not reels:
        reels = _search_youtube(f"{city} India short video", max_results=10, duration="short")

    return {
        "city": city.title(),
        "reels": reels,
        "status": "success" if reels else "no_results",
    }
