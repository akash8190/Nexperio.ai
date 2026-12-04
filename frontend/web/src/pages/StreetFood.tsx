import { useState } from 'react';
import { xperioApi } from '../services/api';

const ICONIC_STREET_FOODS = [
  { city: 'Mumbai', dish: 'Vada Pav', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Vada_Pav-Indian_street_food.JPG/1280px-Vada_Pav-Indian_street_food.JPG', desc: 'The quintessential Mumbai street food: a spicy potato dumpling in a soft bun.' },
  { city: 'Delhi', dish: 'Aloo Tikki Chaat', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Aloo_Tikki_served_with_chutneys.jpg/1280px-Aloo_Tikki_served_with_chutneys.jpg', desc: 'Crispy potato patties topped with sweet yogurt and tangy chutneys.' },
  { city: 'Kolkata', dish: 'Kathi Roll', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Kolkata_Rolls.jpg/1280px-Kolkata_Rolls.jpg', desc: 'Skewer-roasted kebabs wrapped in a flaky paratha.' },
  { city: 'Indore', dish: 'Poha Jalebi', image: 'https://upload.wikimedia.org/wikipedia/commons/8/80/Poha.jpg', desc: 'A unique sweet and savory breakfast combo native to Indore.' },
  { city: 'Amritsar', dish: 'Amritsari Kulcha', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/dd/Chole_Kulcha_Meal_-_Order_Food_Online_in_Mumbai_%2831013272937%29.jpg/1280px-Chole_Kulcha_Meal_-_Order_Food_Online_in_Mumbai_%2831013272937%29.jpg', desc: 'Crispy stuffed bread served with spicy chole and butter.' },
  { city: 'Chennai', dish: 'Murukku Sandwich', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/A_Traditional_Tamil_Snack_Murukku.jpg/1280px-A_Traditional_Tamil_Snack_Murukku.jpg', desc: 'A uniquely Chennai street snack combining crunchy murukku with fresh veggies.' }
];

interface StreetFoodSpot {
  name: string;
  type: string;
  description: string;
  image: string;
  rating: number;
  totalRatings: number;
  priceLevel?: string;
  isOpen?: boolean | null;
  location: string;
  mapQuery: string;
}

interface StreetFoodResponse {
  city?: string;
  street_food?: {
    city?: string;
    message?: string;
    spots?: StreetFoodSpot[];
  };
}

export default function StreetFood() {
  const [city, setCity] = useState('');
  const [distance, setDistance] = useState<number>(5);
  const [data, setData] = useState<StreetFoodResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (targetCity?: string) => {
    const searchCity = targetCity || city;
    if (!searchCity.trim()) return;
    
    if (targetCity) setCity(targetCity);
    
    setLoading(true);
    setError('');
    try {
      const result = await xperioApi.getStreetFood(searchCity, distance);
      setData(result);
    } catch {
      setError('Failed to load street food recommendations.');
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
        <span className="hero-badge" style={{color: '#e74c3c', borderColor: 'rgba(231, 76, 60, 0.3)', background: 'rgba(231, 76, 60, 0.05)'}}>
          Street Food Culture
        </span>
        <h1>Experience the Pulse of the Streets</h1>
        <p style={{maxWidth: '600px', margin: '0 auto', color: 'var(--text-muted)', fontSize: '1.2rem'}}>
          Discover legendary stalls, famous chaat corners, and hidden hawker gems across India's vibrant cities.
        </p>

        {/* Search Experience */}
        <div className="food-search-wrapper" style={{borderColor: 'rgba(231, 76, 60, 0.2)'}}>
          <input 
            className="food-search-input"
            type="text" 
            placeholder="Search city (e.g. Delhi, Mumbai...)" 
            value={city} 
            onChange={(e) => setCity(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button 
            className="food-search-btn" 
            onClick={() => handleSearch()} 
            disabled={loading}
            style={{background: 'linear-gradient(135deg, #e74c3c, #c0392b)'}}
          >
            {loading ? 'Searching...' : 'Find Street Food'}
          </button>
        </div>

        {/* Distance Filters */}
        <div className="filter-group">
          <span style={{marginRight: '1rem', color: 'var(--text-muted)', fontWeight: '500'}}>Radius:</span>
          {[2, 3, 5, 10].map((d) => (
            <button 
              key={d}
              className={`filter-pill ${distance === d ? 'active' : ''}`}
              onClick={() => setDistance(d)}
              style={distance === d ? {background: '#e74c3c', borderColor: '#e74c3c', boxShadow: '0 4px 15px rgba(231, 76, 60, 0.2)'} : {}}
            >
              &lt; {d} km
            </button>
          ))}
        </div>
      </div>

      {/* Iconic Street Foods Section */}
      {!data && (
        <section className="reveal active" style={{marginTop: '4rem'}}>
          <div className="section-title">
            <span className="hero-badge" style={{color: '#f39c12', borderColor: 'rgba(243, 156, 18, 0.3)', background: 'rgba(243, 156, 18, 0.05)', marginBottom: '1rem'}}>Legendary Bites</span>
            <h2>Iconic Street Flavors</h2>
            <p>Every corner has a specialty. Click to explore the streets.</p>
          </div>
          <div className="city-grid" style={{gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))'}}>
            {ICONIC_STREET_FOODS.map((item) => (
              <div 
                key={item.city} 
                className="city-card" 
                style={{height: '300px', cursor: 'pointer'}}
                onClick={() => handleSearch(item.city)}
              >
                <img src={item.image} alt={item.dish} />

                <div className="city-info">
                  <span className="badge" style={{background: '#e74c3c', color: 'white', padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem'}}>{item.city}</span>
                  <h3>{item.dish}</h3>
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
      {data && (
        <div id="results-view" className="results-wrapper" style={{paddingTop: '2rem'}}>
          <button 
            onClick={() => setData(null)}
            style={{background: 'transparent', color: 'var(--text-muted)', border: 'none', cursor: 'pointer', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem'}}
          >
            ← Back to Featured
          </button>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem'}}>
            <div>
              <h2 style={{fontSize: '2rem', marginBottom: '0.5rem'}}>
                Street Eats in <span style={{color: '#e74c3c'}}>{data?.street_food?.city || city}</span>
              </h2>
              <p style={{color: 'var(--text-muted)'}}>
                Showing {data.street_food?.spots?.length || 0} spots within {distance}km
              </p>
            </div>
            <div className="hero-badge" style={{color: '#e74c3c', borderColor: 'rgba(231, 76, 60, 0.3)'}}>
              Local Favorites
            </div>
          </div>


          
          {data?.street_food?.message || !data?.street_food?.spots ? (
            <div className="glass-effect" style={{padding: '4rem', textAlign: 'center'}}>
              <span style={{fontSize: '3rem', display: 'block', marginBottom: '1.5rem'}}>🌭</span>
              <h3>No street food spots found yet.</h3>
              <p style={{color: 'var(--text-muted)'}}>{data?.street_food?.message || "Try searching for another city."}</p>
            </div>
          ) : (
            <div className="food-grid">
              {data.street_food.spots.map((spot: StreetFoodSpot, index: number) => (
                <div key={index} className="food-card" style={{animationDelay: `${index * 0.1}s`}}>
                  <div style={{position: 'relative', overflow: 'hidden'}}>
                    <img className="food-card-img" src={spot.image} alt={spot.name} />
                    <div style={{
                      position: 'absolute', 
                      top: '1rem', 
                      right: '1rem',
                      background: 'rgba(15, 23, 42, 0.8)',
                      backdropFilter: 'blur(10px)',
                      padding: '0.4rem 0.8rem',
                      borderRadius: '10px',
                      fontSize: '0.85rem',
                      fontWeight: 'bold',
                      color: spot.isOpen ? '#2ecc71' : '#ff6b6b',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                      {spot.isOpen !== null && spot.isOpen !== undefined ? (spot.isOpen ? '● Open Now' : '● Closed') : '● Unknown'}
                    </div>
                    {spot.priceLevel && (
                      <div style={{
                        position: 'absolute', 
                        bottom: '1rem', 
                        left: '1rem',
                        background: 'rgba(0, 0, 0, 0.7)',
                        color: '#f39c12',
                        padding: '0.25rem 0.6rem',
                        borderRadius: '8px',
                        fontWeight: 'bold',
                        fontSize: '0.9rem',
                        backdropFilter: 'blur(5px)'
                      }}>
                        {spot.priceLevel}
                      </div>
                    )}
                  </div>
                  <div className="food-card-body">
                    <div className="food-card-tag" style={{background: 'rgba(231, 76, 60, 0.1)', color: '#e74c3c'}}>{spot.type}</div>
                    <h3 className="food-card-title">{spot.name}</h3>
                    <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem'}}>
                      <span>📍</span> {spot.location}
                    </div>
                    <p style={{color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5', minHeight: '4.5rem'}}>
                      {spot.description}
                    </p>
                    <div className="food-card-meta">
                      <div className="food-rating" style={{color: '#f39c12'}}>
                        <span>⭐</span> {spot.rating} 
                        {spot.totalRatings > 0 && (
                          <span style={{color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '400'}}>
                            ({spot.totalRatings > 1000 ? (spot.totalRatings/1000).toFixed(1) + 'k' : spot.totalRatings})
                          </span>
                        )}
                      </div>
                    </div>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(spot.mapQuery)}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn-main btn-glass"
                      style={{width: '100%', marginTop: '1.5rem', justifyContent: 'center', padding: '0.8rem', borderColor: 'rgba(231, 76, 60, 0.3)'}}
                      onMouseOver={(e) => {
                        e.currentTarget.style.background = 'linear-gradient(135deg, #e74c3c, #c0392b)';
                        e.currentTarget.style.borderColor = 'transparent';
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                        e.currentTarget.style.borderColor = 'rgba(231, 76, 60, 0.3)';
                      }}
                    >
                      🗺️ Get Directions
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Decorative Food Elements */}
      {!data && !loading && (
        <div style={{marginTop: '6rem', textAlign: 'center', opacity: 0.3}}>
          <div style={{display: 'flex', justifyContent: 'center', gap: '3rem', fontSize: '3rem'}}>
            <span>🌶️</span> <span>🌭</span> <span>🌮</span> <span>🧆</span>
          </div>
        </div>
      )}
    </div>
  );
}
