import { useState } from 'react';
import { xperioApi } from '../services/api';

const ICONIC_CUISINES = [
  { city: 'Hyderabad', dish: 'Hyderabadi Biryani', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/%22Hyderabadi_Dum_Biryani%22.jpg/960px-%22Hyderabadi_Dum_Biryani%22.jpg', desc: 'The world-famous aromatic saffron rice with tender meat.' },
  { city: 'Lucknow', dish: 'Galouti Kebab', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Lula_kebab_2.jpg/960px-Lula_kebab_2.jpg', desc: 'Melt-in-your-mouth minced meat kebabs from the Awadhi kitchen.' },
  { city: 'Delhi', dish: 'Chole Bhature', image: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=800&auto=format&fit=crop&q=80', desc: 'Spicy chickpeas served with fluffy deep-fried bread.' },
  { city: 'Mumbai', dish: 'Pav Bhaji', image: 'https://images.unsplash.com/photo-1606491956391-70868b5d0f47?w=800&auto=format&fit=crop&q=80', desc: 'Spicy mashed vegetable curry served with buttered bread.' },
  { city: 'Kolkata', dish: 'Mishti Doi', image: 'https://upload.wikimedia.org/wikipedia/commons/3/34/Mishti_Doi.jpg', desc: 'Classic Bengali fermented sweet yogurt served in clay pots.' },
  { city: 'Chennai', dish: 'Masala Dosa', image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Rameshwaram_Cafe_Dosa.jpg/960px-Rameshwaram_Cafe_Dosa.jpg', desc: 'Thin crispy crepes filled with spiced potato mash.' }
];

interface FoodDish {
  name: string;
  type: string;
  description: string;
  image: string;
  rating: number;
  totalRatings: number;
  priceLevel: string;
  isOpen?: boolean;
  location: string;
  mapQuery: string;
}

interface FoodResponse {
  city?: string;
  food?: {
    city?: string;
    message?: string;
    dishes?: FoodDish[];
  };
}

export default function Food() {
  const [city, setCity] = useState('');
  const [distance, setDistance] = useState<number>(5);
  const [foodData, setFoodData] = useState<FoodResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (targetCity?: string) => {
    const searchCity = targetCity || city;
    if (!searchCity.trim()) return;
    
    if (targetCity) setCity(targetCity);
    
    setLoading(true);
    setError('');
    try {
      const data = await xperioApi.getFood(searchCity, distance);
      setFoodData(data);
    } catch {
      setError('Failed to load food recommendations.');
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
      {/* Food Hero */}
      <div className="food-hero">
        <span className="hero-badge" style={{color: 'var(--secondary)', borderColor: 'rgba(255, 153, 51, 0.3)', background: 'rgba(255, 153, 51, 0.05)'}}>
          Food Journey
        </span>
        <h1>Savor the Soul of Bharat</h1>
        <p style={{maxWidth: '600px', margin: '0 auto', color: 'var(--text-muted)', fontSize: '1.2rem'}}>
          From aromatic biryanis to crispy dosas, discover the most authentic 
          eateries and hidden culinary gems across 100+ cities.
        </p>

        {/* Search Experience */}
        <div className="food-search-wrapper">
          <input 
            className="food-search-input"
            type="text" 
            placeholder="Search city (e.g. Hyderabad, Lucknow...)" 
            value={city} 
            onChange={(e) => setCity(e.target.value)} 
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button className="food-search-btn" onClick={() => handleSearch()} disabled={loading}>
            {loading ? 'Discovering...' : 'Search Food'}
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
            >
              {d} km
            </button>
          ))}
        </div>
      </div>

      {/* Iconic Cuisines Section */}
      {!foodData && (
        <section className="reveal active" style={{marginTop: '4rem'}}>
          <div className="section-title">
            <span className="hero-badge" style={{color: 'var(--highlight)', borderColor: 'rgba(255, 191, 0, 0.3)', background: 'rgba(255, 191, 0, 0.05)', marginBottom: '1rem'}}>City Favorites</span>
            <h2>Iconic Culinary Landmarks</h2>
            <p>Every city in India has a story told through its flavor. Click to explore.</p>
          </div>
          <div className="city-grid" style={{gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))'}}>
            {ICONIC_CUISINES.map((item) => (
              <div 
                key={item.city} 
                className="city-card" 
                style={{height: '300px', cursor: 'pointer'}}
                onClick={() => handleSearch(item.city)}
              >
                <img src={item.image} alt={item.dish} />

                <div className="city-info">
                  <span className="badge" style={{background: 'var(--secondary)', color: 'white'}}>{item.city}</span>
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
      {foodData && (
        <div id="results-view" className="results-wrapper" style={{paddingTop: '2rem'}}>
          <button 
            onClick={() => setFoodData(null)}
            style={{background: 'transparent', color: 'var(--text-muted)', border: 'none', cursor: 'pointer', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem'}}
          >
            ← Back to Featured
          </button>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem'}}>
            <div>
              <h2 style={{fontSize: '2rem', marginBottom: '0.5rem'}}>
                Top Picks in <span style={{color: 'var(--secondary)'}}>{foodData?.food?.city || city}</span>
              </h2>
              <p style={{color: 'var(--text-muted)'}}>
                Showing {foodData.food?.dishes?.length || 0} authentic places within {distance}km
              </p>
            </div>
            <div className="hero-badge" style={{color: 'var(--accent)', borderColor: 'rgba(20, 184, 166, 0.3)'}}>
              AI Curated
            </div>
          </div>


          
          {foodData?.food?.message || !foodData?.food?.dishes ? (
            <div className="glass-effect" style={{padding: '4rem', textAlign: 'center'}}>
              <span style={{fontSize: '3rem', display: 'block', marginBottom: '1.5rem'}}>🍲</span>
              <h3>No recommendations found yet.</h3>
              <p style={{color: 'var(--text-muted)'}}>{foodData?.food?.message || "Try searching for another city like 'Mumbai' or 'Delhi'."}</p>
            </div>
          ) : (
            <div className="food-grid">
              {foodData.food.dishes.map((dish: FoodDish, index: number) => (
                <div key={index} className="food-card" style={{animationDelay: `${index * 0.1}s`}}>
                  <div style={{position: 'relative', overflow: 'hidden'}}>
                    <img className="food-card-img" src={dish.image} alt={dish.name} />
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
                      color: dish.isOpen ? 'var(--accent)' : '#ff6b6b',
                      border: '1px solid rgba(255,255,255,0.1)'
                    }}>
                      {dish.isOpen ? '● Open Now' : '● Closed'}
                    </div>
                  </div>
                  <div className="food-card-body">
                    <div className="food-card-tag">{dish.type}</div>
                    <h3 className="food-card-title">{dish.name}</h3>
                    <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem'}}>
                      <span>📍</span> {dish.location}
                    </div>
                    <p style={{color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5', minHeight: '4.5rem'}}>
                      {dish.description}
                    </p>
                    <div className="food-card-meta">
                      <div className="food-rating">
                        <span>⭐</span> {dish.rating} 
                        <span style={{color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: '400'}}>
                          ({dish.totalRatings > 1000 ? (dish.totalRatings/1000).toFixed(1) + 'k' : dish.totalRatings})
                        </span>
                      </div>
                      <div style={{color: 'var(--accent)', fontWeight: 'bold'}}>{dish.priceLevel}</div>
                    </div>
                    <a 
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dish.mapQuery)}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn-main btn-glass"
                      style={{width: '100%', marginTop: '1.5rem', justifyContent: 'center', padding: '0.8rem'}}
                    >
                      🗺️ View on Maps
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Decorative Food Elements */}
      {!foodData && !loading && (
        <div style={{marginTop: '6rem', textAlign: 'center', opacity: 0.3}}>
          <div style={{display: 'flex', justifyContent: 'center', gap: '3rem', fontSize: '3rem'}}>
            <span>🥟</span> <span>🍛</span> <span>🥘</span> <span>🍢</span>
          </div>
        </div>
      )}
    </div>
  );
}
