import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: Date;
}

export default function AIChat() {
  const [msg, setMsg] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Namaste! I'm your NeXperio guide. How can I help you explore India today?",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [currentlyReadingId, setCurrentlyReadingId] = useState<string | null>(null);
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
    // Try to use English-India voice if available for natural regional reading
    const enVoice = voices.find(v => v.lang.startsWith('en-IN')) || voices.find(v => v.lang.startsWith('en'));
    if (enVoice) {
      utterance.voice = enVoice;
    }

    utterance.onend = () => {
      setCurrentlyReadingId(null);
    };
    utterance.onerror = () => {
      setCurrentlyReadingId(null);
    };

    setCurrentlyReadingId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  const handleSend = async () => {
    if (!msg.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: msg,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setMsg("");
    setIsTyping(true);

    try {
      const response = await fetch("http://localhost:5000/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: msg, history: messages })
      });
      const data = await response.json();
      
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: data.response || "Sorry, I couldn't process that.",
        sender: 'ai',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiResponse]);
    } catch (err) {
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
                paddingRight: m.sender === 'ai' ? '2.5rem' : '1.25rem' 
              }}
            >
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

      <div className="chat-input-area">
        <input
          className="chat-input"
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask about cities, food, or culture..."
          disabled={isTyping}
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
  );
}
