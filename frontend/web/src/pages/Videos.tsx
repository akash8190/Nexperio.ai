import { useState, useEffect, useRef } from 'react';
import { xperioApi } from '../services/api';

interface VideoInfo {
  title: string;
  videoId: string;
  description: string;
  thumbnail?: string;
  channelTitle?: string;
  views?: number;
  likes?: number;
  duration?: string;
}

const FEATURED_CITIES = ['Mumbai', 'Delhi', 'Jaipur', 'Varanasi', 'Kerala', 'Goa'];

function formatViews(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  return String(n);
}

export default function Videos() {
  const [city, setCity] = useState('Mumbai');
  const [searchInput, setSearchInput] = useState('');
  const [videos, setVideos] = useState<VideoInfo[]>([]);
  const [reels, setReels] = useState<VideoInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [reelsLoading, setReelsLoading] = useState(false);
  const [activeVideo, setActiveVideo] = useState<VideoInfo | null>(null);
  const [activeReel, setActiveReel] = useState<VideoInfo | null>(null);
  const reelsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchVideos(city);
    fetchReels(city);
  }, [city]);

  const fetchVideos = async (cityName: string) => {
    setLoading(true);
    try {
      const data = await xperioApi.getVideos(cityName);
      if (data && data.videos && data.videos.length > 0) {
        setVideos(data.videos);
        setActiveVideo(data.videos[0]);
      } else {
        setVideos([]);
        setActiveVideo(null);
      }
    } catch (error) {
      console.error('Error fetching videos:', error);
      setVideos([]);
      setActiveVideo(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchReels = async (cityName: string) => {
    setReelsLoading(true);
    try {
      const data = await xperioApi.getReels(cityName);
      if (data && data.reels && data.reels.length > 0) {
        setReels(data.reels);
      } else {
        setReels([]);
      }
    } catch (error) {
      console.error('Error fetching reels:', error);
      setReels([]);
    } finally {
      setReelsLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setCity(searchInput);
    }
  };

  const scrollReels = (direction: 'left' | 'right') => {
    if (reelsContainerRef.current) {
      const scrollAmount = 280;
      reelsContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <div style={{ padding: '2rem 5%', maxWidth: '1400px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '3rem' }} className="animate-fade">
        <h1 style={{ fontSize: '3.5rem', fontWeight: 800, background: 'linear-gradient(to right, #6366f1, #14b8a6)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '1rem' }}>
          Cinematic India
        </h1>
        <p style={{ fontSize: '1.2rem', color: '#94a3b8', maxWidth: '700px', margin: '0 auto' }}>
          Real travel videos & reels fetched live from YouTube. Explore India through the eyes of creators.
        </p>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="food-search-wrapper animate-fade" style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder="Search for a city (e.g. Goa, Ladakh...)"
          className="food-search-input"
        />
        <button type="submit" className="food-search-btn">Explore</button>
      </form>

      {/* City Pills */}
      <div className="filter-group animate-fade" style={{ justifyContent: 'center', marginBottom: '2rem' }}>
        {FEATURED_CITIES.map(c => (
          <button
            key={c}
            onClick={() => { setCity(c); setSearchInput(''); }}
            className={`filter-pill ${city.toLowerCase() === c.toLowerCase() ? 'active' : ''}`}
          >
            {c}
          </button>
        ))}
      </div>



      {/* ═══════════════ REELS SECTION ═══════════════ */}
      <section style={{ marginBottom: '4rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.8rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span style={{ background: 'linear-gradient(135deg, #ec4899, #f97316)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>🔥 Reels</span>
            <span style={{ color: '#94a3b8', fontWeight: 400, fontSize: '1rem' }}>Short clips from {city}</span>
          </h2>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={() => scrollReels('left')} style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 18l-6-6 6-6"/></svg>
            </button>
            <button onClick={() => scrollReels('right')} style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 18l6-6-6-6"/></svg>
            </button>
          </div>
        </div>

        {reelsLoading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#94a3b8' }}>Loading reels...</div>
        ) : reels.length > 0 ? (
          <>
            <div
              ref={reelsContainerRef}
              style={{
                display: 'flex', gap: '1rem', overflowX: 'auto', scrollSnapType: 'x mandatory',
                paddingBottom: '1rem', scrollbarWidth: 'none',
              }}
            >
              {reels.map((reel, i) => (
                <div
                  key={reel.videoId + i}
                  onClick={() => setActiveReel(reel)}
                  style={{
                    minWidth: '200px', maxWidth: '200px', scrollSnapAlign: 'start', cursor: 'pointer',
                    borderRadius: '16px', overflow: 'hidden', position: 'relative',
                    background: 'rgba(15, 23, 42, 0.7)', border: activeReel?.videoId === reel.videoId ? '2px solid #ec4899' : '1px solid rgba(255,255,255,0.06)',
                    transition: 'all 0.3s ease', flexShrink: 0,
                  }}
                >
                  {/* Thumbnail (9:16 aspect ratio) */}
                  <div style={{ position: 'relative', paddingBottom: '177%', background: '#0f172a' }}>
                    <img
                      src={reel.thumbnail || `https://img.youtube.com/vi/${reel.videoId}/hqdefault.jpg`}
                      alt={reel.title}
                      style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {/* Gradient overlay */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%', background: 'linear-gradient(to top, rgba(0,0,0,0.85), transparent)' }} />
                    {/* Play icon */}
                    <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: '40px', height: '40px', background: 'rgba(236,72,153,0.85)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingLeft: '3px', opacity: 0.9 }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M8 5v14l11-7z"/></svg>
                    </div>
                    {/* Views badge */}
                    {reel.views ? (
                      <div style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.7)', borderRadius: '6px', padding: '2px 8px', fontSize: '0.7rem', color: 'white' }}>
                        {formatViews(reel.views)} views
                      </div>
                    ) : null}
                    {/* Title */}
                    <div style={{ position: 'absolute', bottom: '8px', left: '8px', right: '8px' }}>
                      <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'white', lineHeight: '1.3', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const }}>
                        {reel.title}
                      </p>
                      {reel.channelTitle && (
                        <p style={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.6)', marginTop: '2px' }}>{reel.channelTitle}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Reel Player Modal */}
            {activeReel && (
              <div style={{ marginTop: '1.5rem', background: 'rgba(15,23,42,0.8)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', maxWidth: '400px', margin: '1.5rem auto 0' }}>
                <div style={{ position: 'relative', paddingBottom: '177%' }}>
                  <iframe
                    src={`https://www.youtube.com/embed/${activeReel.videoId}?autoplay=1&rel=0`}
                    title={activeReel.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                  />
                </div>
                <div style={{ padding: '1rem 1.25rem' }}>
                  <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'white', marginBottom: '0.25rem' }}>{activeReel.title}</h4>
                  <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{activeReel.channelTitle}</p>
                  <button onClick={() => setActiveReel(null)} style={{ marginTop: '0.75rem', padding: '0.4rem 1.2rem', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: 'white', cursor: 'pointer', fontSize: '0.85rem' }}>
                    Close
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#64748b', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
            No reels found for "{city}". Try another destination!
          </div>
        )}
      </section>

      {/* ═══════════════ VIDEOS SECTION ═══════════════ */}
      <section>
        <h2 style={{ fontSize: '1.8rem', fontWeight: 700, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <span>🎬 Travel Videos</span>
          <span style={{ color: '#94a3b8', fontWeight: 400, fontSize: '1rem' }}>from {city}</span>
        </h2>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#94a3b8' }}>Loading videos...</div>
        ) : videos.length > 0 && activeVideo ? (
          <div className="animate-fade">
            {/* Main Player */}
            <div style={{ background: 'rgba(15, 23, 42, 0.7)', padding: '0.75rem', borderRadius: '24px', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5)', marginBottom: '2.5rem' }}>
              <div style={{ position: 'relative', paddingBottom: '56.25%', borderRadius: '16px', overflow: 'hidden' }}>
                <iframe
                  src={`https://www.youtube.com/embed/${activeVideo.videoId}?autoplay=1&mute=1&rel=0`}
                  title={activeVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                />
              </div>
              <div style={{ padding: '1.5rem 1rem 1rem' }}>
                <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: 'white', marginBottom: '0.5rem' }}>{activeVideo.title}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>
                  {activeVideo.channelTitle && <span>📺 {activeVideo.channelTitle}</span>}
                  {activeVideo.views ? <span>👁 {formatViews(activeVideo.views)} views</span> : null}
                  {activeVideo.likes ? <span>❤️ {formatViews(activeVideo.likes)}</span> : null}
                </div>
                <p style={{ color: '#64748b', marginTop: '0.75rem', fontSize: '0.95rem', lineHeight: '1.5' }}>{activeVideo.description}</p>
              </div>
            </div>

            {/* Video Grid */}
            {videos.length > 1 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
                {videos.map((video, i) => (
                  <div
                    key={video.videoId + i}
                    onClick={() => setActiveVideo(video)}
                    style={{
                      background: activeVideo.videoId === video.videoId ? 'rgba(99, 102, 241, 0.08)' : 'rgba(255, 255, 255, 0.02)',
                      borderRadius: '16px', overflow: 'hidden', cursor: 'pointer',
                      border: activeVideo.videoId === video.videoId ? '1px solid #6366f1' : '1px solid rgba(255,255,255,0.05)',
                      transition: 'all 0.3s ease',
                    }}
                  >
                    <div style={{ position: 'relative', paddingBottom: '56.25%' }}>
                      <img
                        src={video.thumbnail || `https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`}
                        alt={video.title}
                        style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { e.currentTarget.src = `https://img.youtube.com/vi/${video.videoId}/hqdefault.jpg`; }}
                      />
                      {activeVideo.videoId === video.videoId && (
                        <div style={{ position: 'absolute', top: '8px', left: '8px', background: '#6366f1', borderRadius: '6px', padding: '2px 10px', fontSize: '0.75rem', fontWeight: 700, color: 'white' }}>
                          NOW PLAYING
                        </div>
                      )}
                      {video.views ? (
                        <div style={{ position: 'absolute', bottom: '8px', right: '8px', background: 'rgba(0,0,0,0.75)', borderRadius: '6px', padding: '2px 8px', fontSize: '0.75rem', color: 'white' }}>
                          {formatViews(video.views)} views
                        </div>
                      ) : null}
                    </div>
                    <div style={{ padding: '1rem' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'white', marginBottom: '0.4rem', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' as const }}>{video.title}</h4>
                      {video.channelTitle && <p style={{ fontSize: '0.8rem', color: '#64748b' }}>{video.channelTitle}</p>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '4rem', color: '#64748b', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
            No videos found for "{city}". Try another destination!
          </div>
        )}
      </section>
    </div>
  );
}
