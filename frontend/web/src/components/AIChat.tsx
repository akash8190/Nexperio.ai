import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { checkClientInput } from "../services/guardrails";
import { API_BASE_URL } from "../services/api";

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
  blocked?: boolean;
}

export default function AIChat() {
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Namaste! I'm your Xperio Travel Genie. How can I help you explore India today?",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [currentlyReadingId, setCurrentlyReadingId] = useState<string | null>(null);
  const [inputWarning, setInputWarning] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  // Clear warning when user starts typing again
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMsg(e.target.value);
    if (inputWarning) setInputWarning(null);
  };

  const handleSpeak = (text: string, messageId: string) => {
    if (currentlyReadingId === messageId) {
      window.speechSynthesis.cancel();
      setCurrentlyReadingId(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Remove markdown characters for a cleaner spoken text
    const cleanText = text.replace(/[*#_`~]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const voices = window.speechSynthesis.getVoices();
    const enVoice = voices.find(v => v.lang.startsWith('en-IN')) || voices.find(v => v.lang.startsWith('en'));
    if (enVoice) {
      utterance.voice = enVoice;
    }

    utterance.onend = () => setCurrentlyReadingId(null);
    utterance.onerror = () => setCurrentlyReadingId(null);

    setCurrentlyReadingId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async () => {
    if (!msg.trim()) return;

    // ── Client-Side Guardrail Check ──
    const guardResult = checkClientInput(msg);
    if (!guardResult.allowed) {
      setInputWarning(guardResult.warning || "Input not allowed.");
      return;
    }

    const safeMsg = guardResult.sanitizedText || msg;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: msg,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setMsg("");
    setInputWarning(null);
    setIsTyping(true);

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: safeMsg, history: messages })
      });
      const data = await response.json();

      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response || "Sorry, I couldn't process that.",
        sender: 'ai',
        timestamp: new Date(),
        blocked: data.blocked === true,
      };
      setMessages(prev => [...prev, aiResponse]);
    } catch {
      const errorResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: "My connection to the backend seems to be down. Please ensure the API Gateway and AI Server are running!",
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="ai-chat">
      {/* ── Safety Badge Header ── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '6px',
        padding: '6px 14px',
        margin: '0 0 8px 0',
        background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.12), rgba(16, 185, 129, 0.06))',
        border: '1px solid rgba(16, 185, 129, 0.3)',
        borderRadius: '20px',
        fontSize: '0.72rem',
        color: '#10b981',
        fontWeight: 600,
        letterSpacing: '0.03em',
        width: 'fit-content',
        alignSelf: 'center',
      }}>
        <span style={{ fontSize: '0.9rem' }}>🛡️</span>
        <span>Protected by Xperio AI Safety</span>
        <span style={{
          width: '6px',
          height: '6px',
          borderRadius: '50%',
          background: '#10b981',
          display: 'inline-block',
          animation: 'pulse 2s infinite',
          flexShrink: 0,
        }} />
      </div>

      <div className="chat-history">
        {messages.map((m) => (
          <div key={m.id} className={`message-wrapper ${m.sender}`}>
            <div className="message-avatar">
              {m.sender === 'user' ? '👤' : '✨'}
            </div>
            <div
              className="message-bubble markdown-body"
              style={{
                position: 'relative',
                paddingRight: m.sender === 'ai' ? '2.5rem' : '1.25rem',
                // Slightly different style for server-blocked messages
                ...(m.blocked ? {
                  borderLeft: '3px solid rgba(251, 146, 60, 0.6)',
                  background: 'rgba(251, 146, 60, 0.06)',
                } : {})
              }}
            >
              {m.blocked && (
                <div style={{
                  fontSize: '0.68rem',
                  color: '#f97316',
                  fontWeight: 700,
                  marginBottom: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                }}>
                  <span>🛡️</span> Xperio Safety Shield
                </div>
              )}
              <ReactMarkdown>{m.text}</ReactMarkdown>
              {m.sender === 'ai' && (
                <button
                  onClick={() => handleSpeak(m.text, m.id)}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '10px',
                    background: 'transparent',
                    border: 'none',
                    color: currentlyReadingId === m.id ? 'var(--accent)' : 'var(--text-muted)',
                    cursor: 'pointer',
                    fontSize: '1.1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    borderRadius: '50%',
                    transition: 'all 0.2s',
                  }}
                  title={currentlyReadingId === m.id ? "Stop Listening" : "Listen to this message"}
                >
                  {currentlyReadingId === m.id ? '🛑' : '🔊'}
                </button>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="message-wrapper ai">
            <div className="message-avatar">✨</div>
            <div className="message-bubble">
              <div className="typing-indicator">
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
                <div className="typing-dot"></div>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="chat-input-area" style={{ flexDirection: 'column', gap: '6px' }}>
        {/* ── Inline Warning Banner ── */}
        {inputWarning && (
          <div style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '8px',
            padding: '10px 14px',
            background: 'linear-gradient(135deg, rgba(251, 146, 60, 0.15), rgba(251, 146, 60, 0.08))',
            border: '1px solid rgba(251, 146, 60, 0.4)',
            borderRadius: '12px',
            fontSize: '0.78rem',
            color: '#fed7aa',
            lineHeight: 1.4,
            animation: 'fadeIn 0.2s ease',
          }}>
            <span style={{ flexShrink: 0, marginTop: '1px' }}>🛡️</span>
            <span>{inputWarning}</span>
          </div>
        )}

        <div style={{ display: 'flex', width: '100%', gap: '8px' }}>
          <input
            className="chat-input"
            value={msg}
            onChange={handleInputChange}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about cities, food, or culture..."
            disabled={isTyping}
            style={inputWarning ? { borderColor: 'rgba(251, 146, 60, 0.6)' } : {}}
          />
          <button
            className="send-btn"
            onClick={handleSend}
            disabled={!msg.trim() || isTyping}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="22" y1="2" x2="11" y2="13"></line>
              <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
