import { Link } from 'react-router-dom';
import AIChat from '../components/AIChat';

import { useEffect, useRef } from 'react';


const FEATURED_CITIES = [
  { 
    name: 'Varanasi', 
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Varanasi%2C_India%2C_Ghats%2C_Cremation_ceremony_in_progress.jpg/960px-Varanasi%2C_India%2C_Ghats%2C_Cremation_ceremony_in_progress.jpg', 
    desc: 'The spiritual heart of India, where eternity meets the Ganges.',
    tag: 'Spiritual'
  },
  { 
    name: 'Jaipur', 
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg', 
    desc: 'The Pink City, a royal tapestry of history and architecture.',
    tag: 'Heritage'
  },
  { 
    name: 'Mumbai', 
    image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=1200&auto=format&fit=crop&q=80', 
    desc: 'Maximum City: the sleepless pulse of dreams and industry.',
    tag: 'Cosmopolitan'
  },
  { 
    name: 'Kerala', 
    image: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=1200&auto=format&fit=crop&q=80', 
    desc: "God's Own Country, where emerald backwaters touch the soul.",
    tag: 'Nature'
  },
  { 
    name: 'Ladakh', 
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f2/Pangong_Tso.jpg/960px-Pangong_Tso.jpg', 
    desc: 'The Land of High Passes, offering surreal Himalayan vistas.',
    tag: 'Adventure'
  },
  { 
    name: 'Delhi', 
    image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=1200&auto=format&fit=crop&q=80', 
    desc: 'A vibrant blend of Mughal grandeur and modern energy.',
    tag: 'Metropolis'
  }
];

const TESTIMONIALS = [
  {
    text: "NeXperio transformed my solo trip to Varanasi. The local street food recommendations were spot on and I felt like a local!",
    author: "Arjun Mehta",
    role: "Travel Blogger",
    avatar: "https://i.pravatar.cc/150?u=arjun"
  },
  {
    text: "The AI assistant is incredible. It helped me plan a 3-day itinerary for Jaipur in seconds, including hidden spots I'd never have found.",
    author: "Sarah Jenkins",
    role: "Digital Nomad",
    avatar: "https://i.pravatar.cc/150?u=sarah"
  },
  {
    text: "Finally, an app that understands the soul of India. The heritage insights are deep and culturally respectful.",
    author: "Priya Sharma",
    role: "History Enthusiast",
    avatar: "https://i.pravatar.cc/150?u=priya"
  }
];

export default function Home() {
  const revealRefs = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
          }
        });
      },
      { threshold: 0.1 }
    );

    revealRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, []);

  const addToRefs = (el: HTMLDivElement | null) => {
    if (el && !revealRefs.current.includes(el)) {
      revealRefs.current.push(el);
    }
  };

  return (
    <div className="home-container">
      {/* Hero Section */}
      <header className="hero-section animate-fade" style={{position: 'relative'}}>
        <div className="hero-text" style={{zIndex: 2}}>
          <span className="hero-badge" style={{color: 'var(--secondary)', borderColor: 'rgba(255, 153, 51, 0.3)', background: 'rgba(255, 153, 51, 0.05)'}}>
            AI-Powered Travel Companion
          </span>
          <h1 style={{marginBottom: '1rem'}}>
            Experience Bharat <br /> 
            <span style={{
              background: 'linear-gradient(to right, #fff, var(--secondary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent'
            }}>Like Never Before.</span>
          </h1>
          <p>
            NeXperio leverages advanced AI to curate the most authentic Indian experiences. 
            From hidden street food gems to the deep-rooted heritage of 100+ cities.
          </p>
          <div className="btn-group">
            <Link to="/food" className="btn-main btn-solid" style={{background: 'var(--secondary)', boxShadow: '0 10px 20px rgba(255, 153, 51, 0.2)'}}>
              Explore Cuisines
            </Link>
            <Link to="/culture" className="btn-main btn-glass">
              Discover Heritage
            </Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-image-container" style={{
            background: 'radial-gradient(circle, rgba(255, 153, 51, 0.2) 0%, transparent 70%)',
            boxShadow: '0 0 100px rgba(255, 153, 51, 0.1)'
          }}></div>
          
          {/* Main Hero Image Center */}
          <div style={{
            position: 'absolute',
            width: '120%',
            height: '120%',
            backgroundImage: 'url("https://images.unsplash.com/photo-1524492707947-5c8e404b9044?q=80&w=1200&auto=format&fit=crop")',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            borderRadius: '24px',
            opacity: 0.2,
            filter: 'blur(2px)',
            zIndex: -1
          }}></div>

          <div className="hero-floating-card card-1" style={{borderColor: 'var(--secondary)'}}>
            <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
              <span style={{fontSize: '2rem'}}>🍜</span>
              <div>
                <div style={{fontWeight: 'bold', color: 'var(--secondary)'}}>Best Chole Bhature</div>
                <div style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>Chandni Chowk, Delhi</div>
              </div>
            </div>
          </div>
          <div className="hero-floating-card card-2" style={{borderColor: 'var(--accent)'}}>
            <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
              <span style={{fontSize: '2rem'}}>🏛️</span>
              <div>
                <div style={{fontWeight: 'bold', color: 'var(--accent)'}}>Hawa Mahal</div>
                <div style={{fontSize: '0.8rem', color: 'var(--text-muted)'}}>Jaipur, Rajasthan</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Stats Section */}
      <section className="feature-row reveal" ref={addToRefs}>
        <div className="feature-box" style={{borderBottom: '4px solid var(--secondary)'}}>
          <span className="feature-icon" style={{filter: 'drop-shadow(0 0 10px rgba(255, 153, 51, 0.3))'}}>🏙️</span>
          <h3 style={{fontSize: '2.5rem', color: 'var(--secondary)', marginBottom: '0.5rem'}}>100+</h3>
          <h4>Cities Explored</h4>
          <p>Extensive database covering every corner of the Indian subcontinent.</p>
        </div>
        <div className="feature-box" style={{borderBottom: '4px solid var(--primary)'}}>
          <span className="feature-icon" style={{filter: 'drop-shadow(0 0 10px rgba(99, 102, 241, 0.3))'}}>🤖</span>
          <h3 style={{fontSize: '2.5rem', color: 'var(--primary)', marginBottom: '0.5rem'}}>AI</h3>
          <h4>Personalized Insights</h4>
          <p>Real-time data and recommendations powered by state-of-the-art AI.</p>
        </div>
        <div className="feature-box" style={{borderBottom: '4px solid var(--accent)'}}>
          <span className="feature-icon" style={{filter: 'drop-shadow(0 0 10px rgba(20, 184, 166, 0.3))'}}>🗺️</span>
          <h3 style={{fontSize: '2.5rem', color: 'var(--accent)', marginBottom: '0.5rem'}}>500+</h3>
          <h4>Hidden Gems</h4>
          <p>Go beyond the tourist traps and discover authentic local favorites.</p>
        </div>
      </section>

      {/* Trending Destinations */}
      <section className="trending-section reveal" ref={addToRefs}>
        <div className="section-title">
          <span className="hero-badge" style={{color: 'var(--accent)', borderColor: 'rgba(20, 184, 166, 0.3)', background: 'rgba(20, 184, 166, 0.05)', marginBottom: '1rem'}}>Popular Picks</span>
          <h2>Trending Destinations</h2>
          <p>The most searched and recommended cities this week.</p>
        </div>
        <div className="city-grid">
          {FEATURED_CITIES.map((city) => (
            <div key={city.name} className="city-card">
              <img src={city.image} alt={city.name} loading="lazy" />

              <div className="city-info">
                <span className="badge" style={{
                  marginBottom: '0.5rem', 
                  background: 'var(--secondary)', 
                  color: 'white',
                  boxShadow: '0 4px 10px rgba(255, 153, 51, 0.3)'
                }}>{city.tag}</span>
                <h3>{city.name}</h3>
                <p>{city.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>



      {/* Why Choose Us / Value Prop */}
      <section className="reveal" ref={addToRefs} style={{marginBottom: '8rem'}}>
        <div className="section-title">
          <h2>Beyond Just Travel</h2>
          <p>We combine technology with local wisdom to provide a holistic travel experience.</p>
        </div>
        <div style={{display: 'flex', gap: '2rem', flexWrap: 'wrap'}}>
          <div className="glass-effect" style={{
            flex: 1, 
            padding: '3rem', 
            minWidth: '300px',
            borderTop: '2px solid var(--accent)'
          }}>
            <h3 style={{marginBottom: '1rem', color: 'var(--accent)'}}>Cultural Sensitivity</h3>
            <p>Our AI is trained to understand and respect local traditions, rituals, and social nuances across diverse regions.</p>
          </div>
          <div className="glass-effect" style={{
            flex: 1, 
            padding: '3rem', 
            minWidth: '300px',
            borderTop: '2px solid var(--highlight)'
          }}>
            <h3 style={{marginBottom: '1rem', color: 'var(--highlight)'}}>Real-time Updates</h3>
            <p>Get instant alerts on local events, weather changes, and opening times of attractions across India.</p>
          </div>
        </div>
      </section>

      {/* AI Chat Integration */}
      <section className="chat-integration glass-effect reveal" ref={addToRefs} style={{
        position: 'relative', 
        overflow: 'hidden',
        borderLeft: '4px solid var(--secondary)'
      }}>
        {/* Background Decoration */}
        <div style={{
          position: 'absolute', 
          top: '-10%', 
          right: '-10%', 
          width: '40%', 
          height: '40%', 
          background: 'radial-gradient(circle, rgba(255, 153, 51, 0.1) 0%, transparent 70%)',
          zIndex: 0,
          opacity: 0.5
        }}></div>

        <div className="chat-desc" style={{padding: '0 4rem', position: 'relative', zIndex: 1}}>
          <span className="hero-badge" style={{color: 'var(--secondary)', borderColor: 'rgba(255, 153, 51, 0.3)', background: 'rgba(255, 153, 51, 0.05)', marginBottom: '1rem'}}>AI Assistant</span>
          <h2 style={{fontSize: '3rem', lineHeight: '1.1', marginBottom: '1.5rem', background: 'linear-gradient(to right, #fff, var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>
            Your Personal <br />Travel Genie
          </h2>
          <p style={{fontSize: '1.2rem', color: 'var(--text-muted)', marginBottom: '2.5rem', maxWidth: '450px'}}>
            Planning a trip but don't know where to start? Ask NeXperio about 
            local customs, must-try dishes, or the best time to visit.
          </p>
          
          <div style={{display: 'flex', flexDirection: 'column', gap: '1.25rem'}}>
            {[
              { text: "Instant Itinerary Planning", icon: "🗓️", color: 'var(--primary)' },
              { text: "Local Language Tips", icon: "🗣️", color: 'var(--secondary)' },
              { text: "Real-time Recommendations", icon: "📍", color: 'var(--accent)' }
            ].map((item, idx) => (
              <div key={idx} style={{
                display: 'flex', 
                alignItems: 'center', 
                gap: '1rem',
                background: 'rgba(255, 255, 255, 0.03)',
                padding: '1rem 1.5rem',
                borderRadius: '16px',
                border: '1px solid var(--glass-border)',
                width: 'fit-content'
              }}>
                <span style={{fontSize: '1.2rem'}}>{item.icon}</span>
                <span style={{fontWeight: '500'}}>{item.text}</span>
                <span style={{marginLeft: 'auto', color: item.color, fontWeight: 'bold'}}>✔</span>
              </div>
            ))}
          </div>
        </div>

        <div className="chat-ui-wrapper" style={{paddingRight: '4rem', position: 'relative', zIndex: 1}}>
          <AIChat />
        </div>
      </section>

      {/* Testimonials */}
      <section className="reveal" ref={addToRefs} style={{marginTop: '8rem'}}>
        <div className="section-title">
          <span className="hero-badge" style={{color: 'var(--highlight)', borderColor: 'rgba(255, 191, 0, 0.3)', background: 'rgba(255, 191, 0, 0.05)', marginBottom: '1rem'}}>Community</span>
          <h2>What Travelers Say</h2>
          <p>Join thousands of explorers who have discovered India through NeXperio.</p>
        </div>
        <div className="testimonials-grid">
          {TESTIMONIALS.map((t, i) => (
            <div key={i} className="testimonial-card" style={{borderTop: '4px solid ' + (i === 0 ? 'var(--primary)' : i === 1 ? 'var(--secondary)' : 'var(--accent)')}}>
              <p style={{fontSize: '1.1rem', fontStyle: 'italic', marginBottom: '1.5rem', position: 'relative', zIndex: 1}}>
                {t.text}
              </p>
              <div className="user-info">
                <img src={t.avatar} alt={t.author} className="user-avatar" style={{border: '2px solid var(--glass-border)'}} />
                <div>
                  <div style={{fontWeight: '600'}}>{t.author}</div>
                  <div style={{fontSize: '0.85rem', color: 'var(--text-muted)'}}>{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="main-footer reveal" ref={addToRefs}>
        <div className="footer-brand">
          <h2 style={{background: 'linear-gradient(to right, var(--primary), var(--secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>NeXperio</h2>
          <p style={{color: 'var(--text-muted)', maxWidth: '300px'}}>
            Your AI-powered bridge to the authentic soul of Bharat. Explore food, culture, and heritage like never before.
          </p>
        </div>
        <div className="footer-links">
          <h4>Explore</h4>
          <ul>
            <li><Link to="/food">Local Cuisines</Link></li>
            <li><Link to="/culture">Culture & Heritage</Link></li>
            <li><Link to="/street-food">Street Food</Link></li>
            <li><a href="#">Hidden Gems</a></li>
          </ul>
        </div>
        <div className="footer-links">
          <h4>Company</h4>
          <ul>
            <li><a href="#">About Us</a></li>
            <li><a href="#">Our AI</a></li>
            <li><a href="#">Contact</a></li>
            <li><a href="#">Privacy Policy</a></li>
          </ul>
        </div>
        <div className="footer-links">
          <h4>Connect</h4>
          <ul>
            <li><a href="#" style={{color: 'var(--secondary)'}}>Instagram</a></li>
            <li><a href="#" style={{color: 'var(--primary)'}}>Twitter</a></li>
            <li><a href="#" style={{color: 'var(--accent)'}}>LinkedIn</a></li>
            <li><a href="#" style={{color: 'var(--highlight)'}}>YouTube</a></li>
          </ul>
        </div>
        <div className="footer-bottom">
          <p>© 2026 NeXperio AI. All rights reserved. Made with ❤️ in India.</p>
        </div>
      </footer>
    </div>
  );
}
