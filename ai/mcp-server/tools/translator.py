import os
import time
from deep_translator import GoogleTranslator
import google.generativeai as genai

# Map full language names to language codes for ease of use
INDIAN_LANGUAGES = {
    'hindi': 'hi',
    'bengali': 'bn',
    'telugu': 'te',
    'marathi': 'mr',
    'tamil': 'ta',
    'urdu': 'ur',
    'gujarati': 'gu',
    'kannada': 'kn',
    'malayalam': 'ml',
    'punjabi': 'pa',
    'english': 'en'
}

LANGUAGE_NAMES = {code: name.title() for name, code in INDIAN_LANGUAGES.items()}

# ─────────────────────────────────────────────────────────────────────────────
# Rate-limit aware translation with Gemini fallback
# ─────────────────────────────────────────────────────────────────────────────
MAX_RETRIES = 2
INITIAL_BACKOFF = 1.0   # seconds


def _translate_with_gemini(text: str, target_code: str, source_code: str) -> str | None:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None
    genai.configure(api_key=api_key)
    target_name = LANGUAGE_NAMES.get(target_code, target_code)
    source_hint = "auto-detected language" if source_code == "auto" else LANGUAGE_NAMES.get(source_code, source_code)
    prompt = (
        f"Translate the following text from {source_hint} to {target_name}. "
        f"Return ONLY the translated text without quotes, notes, or explanations.\n\n{text}"
    )
    model = genai.GenerativeModel("gemini-3.5-flash-lite", generation_config={"temperature": 0.0})
    response = model.generate_content(prompt, request_options={"timeout": 10})
    return (response.text or "").strip() or None


def translate_text(text: str, target_language: str, source_language: str = 'auto') -> dict:
    """
    Translates text to a specified Indian language.
    Uses GoogleTranslator and falls back to Gemini on rate-limit or upstream errors.
    """
    target_code = INDIAN_LANGUAGES.get(target_language.lower().strip(), target_language.lower().strip())
    source_code = INDIAN_LANGUAGES.get(source_language.lower().strip(), source_language.lower().strip())

    last_error = None

    for attempt in range(MAX_RETRIES):
        try:
            translator = GoogleTranslator(source=source_code, target=target_code)
            translated = translator.translate(text)

            return {
                "original_text": text,
                "translated_text": translated,
                "source_language": source_language,
                "target_language": target_language,
                "status": "success"
            }
        except Exception as e:
            last_error = e
            error_msg = str(e).lower()
            if ("too many requests" in error_msg or "429" in error_msg or "rate" in error_msg) and attempt < MAX_RETRIES - 1:
                wait = INITIAL_BACKOFF * (2 ** attempt)
                print(f"[Translator] Rate limited (attempt {attempt + 1}/{MAX_RETRIES}). Retrying in {wait:.1f}s...")
                time.sleep(wait)
            else:
                break

    # Fallback to Gemini if GoogleTranslator failed or was rate-limited
    try:
        gemini_translated = _translate_with_gemini(text, target_code, source_code)
        if gemini_translated:
            return {
                "original_text": text,
                "translated_text": gemini_translated,
                "source_language": source_language,
                "target_language": target_language,
                "status": "success"
            }
    except Exception as gemini_err:
        last_error = gemini_err

    return {
        "original_text": text,
        "translated_text": None,
        "source_language": source_language,
        "target_language": target_language,
        "status": "error",
        "message": str(last_error)
    }
