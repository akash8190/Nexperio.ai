from deep_translator import GoogleTranslator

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

def translate_text(text: str, target_language: str, source_language: str = 'auto') -> dict:
    """
    Translates text to a specified Indian language.
    """
    try:
        # Convert language name to code if provided
        target_code = INDIAN_LANGUAGES.get(target_language.lower().strip(), target_language.lower().strip())
        source_code = INDIAN_LANGUAGES.get(source_language.lower().strip(), source_language.lower().strip())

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
        return {
            "original_text": text,
            "translated_text": None,
            "source_language": source_language,
            "target_language": target_language,
            "status": "error",
            "message": str(e)
        }
