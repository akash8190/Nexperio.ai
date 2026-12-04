import { useState } from 'react';
import { xperioApi } from '../services/api';

const INDIAN_LANGUAGES = [
  { code: 'hi', name: 'Hindi' },
  { code: 'bn', name: 'Bengali' },
  { code: 'te', name: 'Telugu' },
  { code: 'mr', name: 'Marathi' },
  { code: 'ta', name: 'Tamil' },
  { code: 'ur', name: 'Urdu' },
  { code: 'gu', name: 'Gujarati' },
  { code: 'kn', name: 'Kannada' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'pa', name: 'Punjabi' },
];

export default function Translator() {
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [targetLanguage, setTargetLanguage] = useState('hi');
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTranslate = async () => {
    if (!inputText.trim()) return;

    setIsTranslating(true);
    setError(null);
    try {
      // Assuming English to Indian language for simplicity in UI
      const result = await xperioApi.translate(inputText, targetLanguage, 'en');
      if (result.status === 'success') {
        setTranslatedText(result.translated_text);
      } else {
        setError(result.message || 'Translation failed.');
      }
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number; data?: { detail?: string; error?: string } } };
      const status = axiosErr.response?.status;
      const detail = axiosErr.response?.data?.detail || axiosErr.response?.data?.error;
      if (status === 429 || (detail && detail.toLowerCase().includes('too many'))) {
        setError('Too many translation requests. Please wait a few seconds and try again.');
      } else {
        setError(detail || 'An error occurred during translation.');
      }
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="home-container">
      <div className="translator-hero animate-fade">
        <h1>India Translator</h1>
        <p className="text-xl text-gray-300 max-w-3xl mx-auto">
          Break the language barrier. Translate your phrases to different Indian languages instantly.
        </p>
      </div>

      <div className="translator-glass-panel animate-fade" style={{ animationDelay: '0.2s' }}>
        <div className="translator-content">
          <div className="lang-select-wrapper">
            <span className="lang-select-label">Translate English to:</span>
            <select 
              className="lang-select"
              value={targetLanguage} 
              onChange={(e) => setTargetLanguage(e.target.value)}
            >
              {INDIAN_LANGUAGES.map(lang => (
                <option key={lang.code} value={lang.code}>{lang.name}</option>
              ))}
            </select>
          </div>

          <div className="translator-boxes">
            {/* Input Box */}
            <div className="translator-input-area">
              <div className="box-header">
                <span>Source Text</span>
                <span className="lang-badge">English</span>
              </div>
              <textarea
                className="translator-textarea"
                placeholder="Enter text in English here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
              />
            </div>

            {/* Swap Icon / Spacer */}
            <div className="swap-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </div>

            {/* Output Box */}
            <div className="translator-output-area">
              <div className="box-header">
                <span>Translation</span>
                <span className="lang-badge">{INDIAN_LANGUAGES.find(l => l.code === targetLanguage)?.name}</span>
              </div>
              <div className={`translator-output-text ${!translatedText && !isTranslating ? 'empty' : ''}`}>
                {isTranslating ? (
                  <span className="pulsing-text" style={{ animation: 'pulse 1.5s infinite' }}>Translating...</span>
                ) : translatedText ? (
                  translatedText
                ) : (
                  'Translation will appear here...'
                )}
              </div>
            </div>
          </div>

          {error && (
            <div className="error-message" style={{ marginTop: '2rem', color: '#ff6b6b', background: 'rgba(255, 107, 107, 0.1)', padding: '1rem', borderRadius: '12px', textAlign: 'center', border: '1px solid rgba(255, 107, 107, 0.2)' }}>
              {error}
            </div>
          )}

          <div className="text-center">
            <button 
              onClick={handleTranslate} 
              disabled={!inputText.trim() || isTranslating}
              className="btn-main btn-translate"
              style={{ opacity: (!inputText.trim() || isTranslating) ? 0.6 : 1, cursor: (!inputText.trim() || isTranslating) ? 'not-allowed' : 'pointer' }}
            >
              {isTranslating ? 'Translating...' : 'Translate to ' + INDIAN_LANGUAGES.find(l => l.code === targetLanguage)?.name}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
