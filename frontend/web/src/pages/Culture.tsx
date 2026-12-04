import { useState } from 'react';
import { xperioApi } from '../services/api';

const ICONIC_CULTURE_SPOTS = [
  { city: 'Agra', name: 'Taj Mahal', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Taj_Mahal_%28Edited%29.jpeg/960px-Taj_Mahal_%28Edited%29.jpeg', desc: 'The iconic ivory-white marble mausoleum, a universal symbol of love.' },
  { city: 'Jaipur', name: 'Hawa Mahal', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg/960px-East_facade_Hawa_Mahal_Jaipur_from_ground_level_%28July_2022%29_-_img_01.jpg', desc: 'The magnificent Palace of Winds with its unique honeycomb structure.' },
  { city: 'Madurai', name: 'Meenakshi Temple', image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=800&auto=format&fit=crop&q=80', desc: 'A historic Hindu temple featuring towering gopurams covered in vibrant carvings.' },
  { city: 'Mumbai', name: 'Gateway of India', image: 'https://images.unsplash.com/photo-1570168007204-dfb528c6958f?w=800&auto=format&fit=crop&q=80', desc: 'The grand arch-monument built during the 20th century overlooking the Arabian Sea.' },
  { city: 'Varanasi', name: 'Ghats of Ganges', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0e/Varanasi%2C_India%2C_Ghats%2C_Cremation_ceremony_in_progress.jpg/960px-Varanasi%2C_India%2C_Ghats%2C_Cremation_ceremony_in_progress.jpg', desc: 'The spiritual heart of India, where ancient rituals meet the holy river.' },
  { city: 'Delhi', name: 'Red Fort', image: 'https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&auto=format&fit=crop&q=80', desc: 'A historic fort in the city of Delhi that served as the main residence of the Mughal Emperors.' }
];

interface CultureHighlight {
  name: string;
  type: string;
  location: string;
  description: string;
  rating: number;
  image?: string;
  mapQuery?: string;
}

interface CultureResponse {
  city?: string;
  culture?: {
    city?: string;
    best_time_to_visit?: string;
    message?: string;
    highlights?: CultureHighlight[];
  };
}

export default function Culture() {
  const [city, setCity] = useState('');
  const [cultureData, setCultureData] = useState<CultureResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (targetCity?: string) => {
    const searchCity = targetCity || city;
    if (!searchCity.trim()) return;
    
    if (targetCity) setCity(targetCity);
    
    setLoading(true);
    setError('');
    try {
      const data = await xperioApi.getCulture(searchCity);
      setCultureData(data);
    } catch {
      setError('Failed to load culture highlights.');
    } finally {
      setLoading(false);
      // Scroll to results
      setTimeout(() => {
        document.getElementById('results-view')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  return (
    <div className="food-explorer-container animate-fade">
      {/* Hero Section */}
      <div className="food-hero">
        <span className="hero-badge" style={{color: '#9b59b6', borderColor: 'rgba(155, 89, 182, 0.3)', background: 'rgba(155, 89, 182, 0.05)'}}>
          Heritage & Culture
        </span>
        <h1>Immerse in the Roots of Bharat</h1>
        <p style={{maxWidth: '600px', margin: '0 auto', color: 'var(--text-muted)', fontSize: '1.2rem'}}>
          Discover majestic monuments, spiritual temples, world-class museums, and serene natural parks.
        </p>

        {/* Search Experience */}
        <div className="food-search-wrapper" style={{borderColor: 'rgba(155, 89, 182, 0.2)'}}>
          <input 
            className="food-search-input"
            type="text" 
            placeholder="Search city (e.g. Jaipur, Varanasi...)" 
            value={city} 
            onChange={(e) => setCity(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button 
            className="food-search-btn" 
            onClick={() => handleSearch()} 
            disabled={loading}
            style={{background: 'linear-gradient(135deg, #9b59b6, #8e44ad)'}}
          >
            {loading ? 'Exploring...' : 'Explore Culture'}
          </button>
        </div>
      </div>

      {/* Iconic Culture Spots Section */}
      {!cultureData && (
        <section className="reveal active" style={{marginTop: '4rem'}}>
          <div className="section-title">
            <span className="hero-badge" style={{color: '#f1c40f', borderColor: 'rgba(241, 196, 15, 0.3)', background: 'rgba(241, 196, 15, 0.05)', marginBottom: '1rem'}}>Wonders of India</span>
            <h2>Favorite Attractions</h2>
            <p>Monuments that stand the test of time. Click to explore.</p>
          </div>
          <div className="city-grid" style={{gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))'}}>
            {ICONIC_CULTURE_SPOTS.map((item) => (
              <div 
                key={item.city} 
                className="city-card" 
                style={{height: '300px', cursor: 'pointer'}}
                onClick={() => handleSearch(item.city)}
              >
                <img src={item.image} alt={item.name} />

                <div className="city-info">
                  <span className="badge" style={{background: '#9b59b6', color: 'white', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem'}}>{item.city}</span>
                  <h3>{item.name}</h3>
                  <p style={{fontSize: '0.85rem'}}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Error State */}
      {error && (
        <div className="glass-effect" style={{padding: '2rem', textAlign: 'center', color: '#ff6b6b', marginBottom: '3rem'}}>
          <span style={{fontSize: '2rem', display: 'block', marginBottom: '1rem'}}>⚠️</span>
          {error}
        </div>
      )}

      {/* Results Section */}
      {cultureData && (
        <div id="results-view" className="results-wrapper" style={{paddingTop: '2rem'}}>
          <button 
            onClick={() => setCultureData(null)}
            style={{background: 'transparent', color: 'var(--text-muted)', border: 'none', cursor: 'pointer', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem'}}
          >
            ← Back to Featured
          </button>
          
          {/* Enhanced Results Header */}
          <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem', gap: '1rem'}}>
            <div>
              <h2 style={{fontSize: '2rem', marginBottom: '0.5rem'}}>
                Culture in <span style={{color: '#9b59b6'}}>{cultureData.culture?.city || city}</span>
              </h2>
              <p style={{color: 'var(--text-muted)'}}>
                Found {cultureData.culture?.highlights?.length || 0} top-rated cultural highlights
              </p>
            </div>
            {cultureData.culture?.best_time_to_visit && (
              <div className="hero-badge" style={{color: '#f1c40f', borderColor: 'rgba(241, 196, 15, 0.3)', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                <span>☀️</span> Best Time: {cultureData.culture.best_time_to_visit}
              </div>
            )}
          </div>


          
          {cultureData.culture?.message || !cultureData.culture?.highlights?.length ? (
            <div className="glass-effect" style={{padding: '4rem', textAlign: 'center'}}>
              <span style={{fontSize: '3rem', display: 'block', marginBottom: '1.5rem'}}>🏛️</span>
              <h3>No cultural highlights found yet.</h3>
              <p style={{color: 'var(--text-muted)'}}>{cultureData.culture?.message || "Try searching for another historic city."}</p>
            </div>
          ) : (
            <div className="food-grid">
              {cultureData.culture.highlights.map((item: CultureHighlight, index: number) => (
                <div key={index} className="food-card" style={{animationDelay: `${index * 0.1}s`}}>
                  <div style={{position: 'relative', overflow: 'hidden'}}>
                    {item.image && (
                      <img className="food-card-img" src={item.image} alt={item.name} />
                    )}
                  </div>
                  <div className="food-card-body">
                    <div className="food-card-tag" style={{background: 'rgba(155, 89, 182, 0.1)', color: '#9b59b6'}}>{item.type}</div>
                    <h3 className="food-card-title">{item.name}</h3>
                    <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem'}}>
                      <span>📍</span> {item.location}
                    </div>
                    <p style={{color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5', minHeight: '4.5rem'}}>
                      {item.description}
                    </p>
                    <div className="food-card-meta">
                      <div className="food-rating" style={{color: '#f1c40f'}}>
                        <span>⭐</span> {item.rating} 
                      </div>
                    </div>
                    {item.mapQuery && (
                      <a 
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.mapQuery)}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn-main btn-glass"
                        style={{width: '100%', marginTop: '1.5rem', justifyContent: 'center', padding: '0.8rem', borderColor: 'rgba(155, 89, 182, 0.3)'}}
                        onMouseOver={(e) => {
                          e.currentTarget.style.background = 'linear-gradient(135deg, #9b59b6, #8e44ad)';
                          e.currentTarget.style.borderColor = 'transparent';
                        }}
                        onMouseOut={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                          e.currentTarget.style.borderColor = 'rgba(155, 89, 182, 0.3)';
                        }}
                      >
                        🗺️ View on Maps
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Decorative Culture Elements */}
      {!cultureData && !loading && (
        <div style={{marginTop: '6rem', textAlign: 'center', opacity: 0.3}}>
          <div style={{display: 'flex', justifyContent: 'center', gap: '3rem', fontSize: '3rem'}}>
            <span>🕌</span> <span>🛕</span> <span>🏛️</span> <span>⛰️</span>
          </div>
        </div>
      )}
    </div>
  );
}
