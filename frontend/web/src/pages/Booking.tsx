import React, { useState, useEffect } from 'react';
import { xperioApi } from '../services/api';


interface Flight {
  id: string;
  airline: string;
  code: string;
  logo: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
  duration: string;
  price: number;
  stops: number;
  date: string;
}

interface Hotel {
  id: string;
  name: string;
  rating: number;
  price: number;
  type: string;
  image: string;
  amenities: string[];
  location: string;
}

interface Experience {
  id: string;
  name: string;
  rating: number;
  price: number;
  type: string;
  image: string;
  duration: string;
  highlights: string[];
  location: string;
}

interface SavedBookingDetails {
  type?: 'flights' | 'hotels' | 'experiences';
  passenger?: { name: string; email: string; phone: string; age: string };
  payment?: { holder: string };
  flight?: (Flight & { seat: string | null; class: string }) | null;
  hotel?: (Hotel & {
    checkIn: string;
    checkOut: string;
    roomType: string;
    guests: number;
    addons: { breakfast: boolean; cab: boolean; spa: boolean };
    nights: number;
  }) | null;
  experience?: (Experience & { date: string; guests: number }) | null;
  amount?: number;
}

interface SavedBooking {
  bookingId: string;
  type: 'flights' | 'hotels' | 'experiences';
  date: string;
  passengers: { name: string; email: string; phone: string; age: string };
  amount: number;
  details: SavedBookingDetails;
}

export default function Booking() {
  // Main view: 'book' | 'my-bookings'
  const [mainTab, setMainTab] = useState<'book' | 'my-bookings'>('book');
  const [savedBookings, setSavedBookings] = useState<SavedBooking[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('xperio_bookings');
    if (stored) {
      try {
        setSavedBookings(JSON.parse(stored));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Tabs: 'flights' | 'hotels' | 'experiences'
  const [activeTab, setActiveTab] = useState<'flights' | 'hotels' | 'experiences'>('flights');
  
  // Search parameters
  const [fromCity, setFromCity] = useState('');
  const [toCity, setToCity] = useState('');
  const [flightDate, setFlightDate] = useState('2026-07-20');
  const [cabinClass, setCabinClass] = useState('Economy');
  
  const [hotelCity, setHotelCity] = useState('');
  const [checkIn, setCheckIn] = useState('2026-07-20');
  const [checkOut, setCheckOut] = useState('2026-07-25');
  const [guests, setGuests] = useState(1);
  const [roomType, setRoomType] = useState('Standard Room');
  
  // Hotel Room upgrade & add-ons
  const [hotelUpgrade, setHotelUpgrade] = useState<'standard' | 'deluxe' | 'presidential'>('standard');
  const [hotelAddons, setHotelAddons] = useState({
    breakfast: false,
    cab: false,
    spa: false
  });

  const [expCity, setExpCity] = useState('');
  const [expDate, setExpDate] = useState('2026-07-20');

  // Search results
  const [flights, setFlights] = useState<Flight[]>([]);
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  // Selection states
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);
  const [selectedExperience, setSelectedExperience] = useState<Experience | null>(null);
  
  // Seating selector for Flights
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null);
  const occupiedSeats = ['1A', '1F', '3B', '5C', '7D', '8E', '10F', '12A', '12F', '14D', '15B'];

  // Wizard steps: 'search' | 'details' | 'payment' | 'voucher'
  const [wizardStep, setWizardStep] = useState<'search' | 'details' | 'payment' | 'voucher'>('search');

  // Passenger details state
  const [passengers, setPassengers] = useState({
    name: '',
    email: '',
    phone: '',
    age: ''
  });

  // Credit card payment state
  const [cardInfo, setCardInfo] = useState({
    number: '',
    holder: '',
    expiry: '',
    cvv: ''
  });
  
  const [isPaying, setIsPaying] = useState(false);
  const [bookingResponse, setBookingResponse] = useState<{ bookingId?: string; success?: boolean; message?: string } | null>(null);

  // Date range night calculator
  const getNights = () => {
    try {
      const checkInDate = new Date(checkIn);
      const checkOutDate = new Date(checkOut);
      const diffTime = checkOutDate.getTime() - checkInDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return diffDays > 0 ? diffDays : 1;
    } catch {
      return 1;
    }
  };

  // Search logic
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSearched(true);
    setSelectedFlight(null);
    setSelectedHotel(null);
    setSelectedExperience(null);
    setSelectedSeat(null);
    
    try {
      if (activeTab === 'flights') {
        if (!fromCity.trim() || !toCity.trim()) {
          setError('Please specify both origin and destination cities.');
          setLoading(false);
          return;
        }
        const data = await xperioApi.searchFlights(fromCity, toCity, flightDate);
        setFlights(data.flights || []);
      } else if (activeTab === 'hotels') {
        if (!hotelCity.trim()) {
          setError('Please enter a city for hotel searches.');
          setLoading(false);
          return;
        }
        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        if (checkOutDate <= checkInDate) {
          setError('Check-out date must be after check-in date.');
          setLoading(false);
          return;
        }
        const data = await xperioApi.searchHotels(hotelCity);
        setHotels(data.hotels || []);
      } else {
        if (!expCity.trim()) {
          setError('Please enter a city for local experience searches.');
          setLoading(false);
          return;
        }
        const data = await xperioApi.searchExperiences(expCity);
        setExperiences(data.experiences || []);
      }
    } catch {
      setError('An error occurred during search. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Passenger Form Submit
  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!passengers.name.trim() || !passengers.email.trim() || !passengers.phone.trim()) {
      setError('Please fill in all contact details.');
      return;
    }
    setError('');
    setWizardStep('payment');
  };

  // Payment Submit
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cardInfo.number.replace(/\s/g, '').length !== 16 || cardInfo.cvv.length !== 3) {
      setError('Please enter a valid 16-digit card number and 3-digit CVV.');
      return;
    }
    
    setError('');
    setIsPaying(true);
    
    // Simulate server checkout lag
    setTimeout(async () => {
      try {
        const totalAmount = getBookingTotal();
        const payload = {
          type: activeTab,
          passenger: passengers,
          payment: { holder: cardInfo.holder },
          flight: activeTab === 'flights' && selectedFlight ? { ...selectedFlight, seat: selectedSeat, class: cabinClass } : null,
          hotel: activeTab === 'hotels' && selectedHotel ? { ...selectedHotel, checkIn, checkOut, roomType: hotelUpgrade === 'standard' ? 'Standard Room' : hotelUpgrade === 'deluxe' ? 'Deluxe Suite' : 'Presidential Suite', guests, addons: hotelAddons, nights: getNights() } : null,
          experience: activeTab === 'experiences' && selectedExperience ? { ...selectedExperience, date: expDate, guests } : null,
          amount: totalAmount
        };
        
        const res = await xperioApi.createBooking(payload);
        
        // Save to localStorage
        const stored = localStorage.getItem('xperio_bookings');
        const list = stored ? JSON.parse(stored) : [];
        const newBookingObj: SavedBooking = {
          bookingId: res.bookingId,
          type: activeTab,
          date: activeTab === 'flights' ? flightDate : activeTab === 'hotels' ? checkIn : expDate,
          passengers: passengers,
          amount: totalAmount,
          details: payload
        };
        const updatedList = [newBookingObj, ...list];
        localStorage.setItem('xperio_bookings', JSON.stringify(updatedList));
        setSavedBookings(updatedList);
        
        setBookingResponse(res);
        setWizardStep('voucher');
      } catch {
        setError('Payment processing failed. Try again.');
      } finally {
        setIsPaying(false);
      }
    }, 2000);
  };

  // Formatting credit card input number with spacing
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardInfo({ ...cardInfo, number: formatted });
  };

  // Helper exit seat validation
  const getSeatLabel = (seat: string) => {
    if (seat.startsWith('1')) return 'First Class / Extra Comfort (+₹1,200)';
    if (seat.startsWith('12')) return 'Exit Row / Extra Legroom (+₹1,200)';
    return `Standard Cabin Seat (${seat})`;
  };

  // Card brand detection
  const getCardBrand = (num: string) => {
    const clean = num.replace(/\s/g, '');
    if (clean.startsWith('4')) return 'Visa';
    if (/^5[1-5]/.test(clean)) return 'Mastercard';
    if (/^3[47]/.test(clean)) return 'Amex';
    if (/^(508[5-9]|6521|60)/.test(clean)) return 'RuPay';
    return '';
  };

  const getBookingTotal = () => {
    if (activeTab === 'flights') {
      const base = selectedFlight?.price || 0;
      const seatFee = selectedSeat?.match(/^(1|12)/) ? 1200 : 0;
      return base + seatFee;
    } else if (activeTab === 'hotels') {
      const nights = getNights();
      let base = selectedHotel?.price || 0;
      if (hotelUpgrade === 'deluxe') base += 2500;
      else if (hotelUpgrade === 'presidential') base += 8000;
      let total = base * nights;
      if (hotelAddons.breakfast) total += 600 * guests * nights;
      if (hotelAddons.cab) total += 1500;
      if (hotelAddons.spa) total += 3000;
      return total;
    } else {
      const base = selectedExperience?.price || 0;
      return base * guests;
    }
  };

  const resetAll = () => {
    setFlights([]);
    setHotels([]);
    setExperiences([]);
    setSelectedFlight(null);
    setSelectedHotel(null);
    setSelectedExperience(null);
    setSelectedSeat(null);
    setSearched(false);
    setWizardStep('search');
    setHotelUpgrade('standard');
    setHotelAddons({ breakfast: false, cab: false, spa: false });
    setPassengers({ name: '', email: '', phone: '', age: '' });
    setCardInfo({ number: '', holder: '', expiry: '', cvv: '' });
    setBookingResponse(null);
    setError('');
  };

  const handleCancelBooking = (bookingId: string) => {
    if (window.confirm(`Are you sure you want to cancel booking ${bookingId}?`)) {
      const updated = savedBookings.filter(b => b.bookingId !== bookingId);
      localStorage.setItem('xperio_bookings', JSON.stringify(updated));
      setSavedBookings(updated);
    }
  };

  return (
    <div className="food-explorer-container animate-fade">
      {/* Top Level Nav Toggler */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div className="food-hero" style={{ margin: 0, textAlign: 'left' }}>
          <span className="hero-badge" style={{ color: 'var(--accent)', borderColor: 'rgba(20, 184, 166, 0.3)', background: 'rgba(20, 184, 166, 0.05)' }}>
            Xperio Travel Center
          </span>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.25rem' }}>Fly, Stay & Experience</h1>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button 
            className={`filter-pill ${mainTab === 'book' ? 'active' : ''}`}
            onClick={() => setMainTab('book')}
            style={{ padding: '0.6rem 1.5rem' }}
          >
            🧭 Book Travel
          </button>
          <button 
            className={`filter-pill ${mainTab === 'my-bookings' ? 'active' : ''}`}
            onClick={() => setMainTab('my-bookings')}
            style={{ padding: '0.6rem 1.5rem' }}
          >
            🧳 My Bookings ({savedBookings.length})
          </button>
        </div>
      </div>

      {mainTab === 'my-bookings' ? (
        <div className="glass-effect animate-fade" style={{ padding: '2.5rem', minHeight: '400px' }}>
          <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem' }}>Your Booked Itineraries</h2>
          {savedBookings.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🧳</span>
              <h3>No bookings placed yet.</h3>
              <p style={{ marginTop: '0.5rem' }}>Your booked flights, hotels, and local experiences will appear here.</p>
              <button onClick={() => setMainTab('book')} className="btn-main btn-solid" style={{ marginTop: '1.5rem', background: 'var(--accent)', padding: '0.5rem 1.5rem' }}>
                Start Exploring
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {savedBookings.map((b) => (
                <div key={b.bookingId} style={{ 
                  background: 'rgba(255, 255, 255, 0.02)', 
                  border: '1px solid var(--glass-border)', 
                  borderRadius: '16px', 
                  padding: '1.5rem 2rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1.5rem'
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <span style={{ fontSize: '1.2rem' }}>
                        {b.type === 'flights' ? '✈️' : b.type === 'hotels' ? '🏨' : '🧭'}
                      </span>
                      <span style={{ fontWeight: 'bold', textTransform: 'capitalize' }}>
                        {b.type} Booking
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                        ID: {b.bookingId}
                      </span>
                    </div>
                    <div style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      {b.type === 'flights' && b.details.flight && (
                        <span>Flight {b.details.flight.code} ({b.details.flight.from} → {b.details.flight.to}) | Seat {b.details.flight.seat}</span>
                      )}
                      {b.type === 'hotels' && b.details.hotel && (
                        <span>Hotel {b.details.hotel.name} | Room: {b.details.hotel.roomType} ({b.details.hotel.nights} Nights)</span>
                      )}
                      {b.type === 'experiences' && b.details.experience && (
                        <span>Experience: {b.details.experience.name} | {b.details.experience.duration}</span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      Traveler: {b.passengers.name} | Date: {b.date}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', minWidth: '150px' }}>
                    <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--accent)' }}>
                      ₹{b.amount.toLocaleString('en-IN')}
                    </div>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                      <button 
                        onClick={() => {
                          setBookingResponse({ bookingId: b.bookingId });
                          setPassengers(b.passengers);
                          setActiveTab(b.type);
                          if (b.type === 'flights' && b.details.flight) {
                            setSelectedFlight(b.details.flight);
                            setSelectedSeat(b.details.flight.seat);
                            setCabinClass(b.details.flight.class);
                          } else if (b.type === 'hotels' && b.details.hotel) {
                            setSelectedHotel(b.details.hotel);
                            setCheckIn(b.details.hotel.checkIn);
                            setCheckOut(b.details.hotel.checkOut);
                            setGuests(b.details.hotel.guests);
                            setRoomType(b.details.hotel.roomType);
                            // sync mock details
                            if (b.details.hotel.roomType.includes('Deluxe')) setHotelUpgrade('deluxe');
                            else if (b.details.hotel.roomType.includes('Presidential')) setHotelUpgrade('presidential');
                            else setHotelUpgrade('standard');
                            setHotelAddons(b.details.hotel.addons || { breakfast: false, cab: false, spa: false });
                          } else if (b.details.experience) {
                            setSelectedExperience(b.details.experience);
                            setExpDate(b.details.experience.date);
                            setGuests(b.details.experience.guests);
                          }
                          setMainTab('book');
                          setWizardStep('voucher');
                        }}
                        className="btn-main btn-glass"
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', borderRadius: '8px' }}
                      >
                        Voucher
                      </button>
                      <button 
                        onClick={() => handleCancelBooking(b.bookingId)}
                        className="btn-main btn-glass" 
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', borderRadius: '8px', color: '#ff6b6b', borderColor: 'rgba(255, 107, 107, 0.2)' }}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <>
          {/* Booking Navigation Stepper */}
          {wizardStep !== 'search' && wizardStep !== 'voucher' && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', marginBottom: '2.5rem' }}>
              <div style={{ color: wizardStep === 'details' ? 'var(--accent)' : 'var(--text-muted)', fontWeight: 'bold' }}>
                1. Travel Details
              </div>
              <div style={{ color: 'var(--text-muted)' }}>→</div>
              <div style={{ color: wizardStep === 'payment' ? 'var(--accent)' : 'var(--text-muted)', fontWeight: 'bold' }}>
                2. Secure Checkout
              </div>
            </div>
          )}

          {/* WIZARD STEP 1: SEARCH & SELECT */}
          {wizardStep === 'search' && (
            <>
              {/* Tabs for Flights vs Hotels vs Experiences */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', marginBottom: '2.5rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => { setActiveTab('flights'); setSearched(false); }}
                  className={`filter-pill ${activeTab === 'flights' ? 'active' : ''}`}
                  style={{ fontSize: '1.05rem', padding: '0.7rem 1.8rem', borderRadius: '100px' }}
                >
                  ✈️ Flights
                </button>
                <button
                  onClick={() => { setActiveTab('hotels'); setSearched(false); }}
                  className={`filter-pill ${activeTab === 'hotels' ? 'active' : ''}`}
                  style={{ fontSize: '1.05rem', padding: '0.7rem 1.8rem', borderRadius: '100px' }}
                >
                  🏨 Hotels & Resorts
                </button>
                <button
                  onClick={() => { setActiveTab('experiences'); setSearched(false); }}
                  className={`filter-pill ${activeTab === 'experiences' ? 'active' : ''}`}
                  style={{ fontSize: '1.05rem', padding: '0.7rem 1.8rem', borderRadius: '100px' }}
                >
                  🧭 Cultural Experiences
                </button>
              </div>

              {/* Search Inputs */}
              <div className="glass-effect" style={{ padding: '2.5rem', maxWidth: '850px', margin: '0 auto 4rem' }}>
                <form onSubmit={handleSearch}>
                  {activeTab === 'flights' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>FROM (CITY)</label>
                        <input
                          type="text"
                          className="chat-input"
                          placeholder="e.g. Mumbai"
                          value={fromCity}
                          onChange={(e) => setFromCity(e.target.value)}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>TO (CITY)</label>
                        <input
                          type="text"
                          className="chat-input"
                          placeholder="e.g. Delhi"
                          value={toCity}
                          onChange={(e) => setToCity(e.target.value)}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>DEPARTURE DATE</label>
                        <input
                          type="date"
                          className="chat-input"
                          value={flightDate}
                          onChange={(e) => setFlightDate(e.target.value)}
                          style={{ width: '100%', color: 'white' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>CABIN CLASS</label>
                        <select
                          className="chat-input"
                          value={cabinClass}
                          onChange={(e) => setCabinClass(e.target.value)}
                          style={{ width: '100%', color: 'white', background: 'var(--bg-dark)' }}
                        >
                          <option value="Economy">Economy</option>
                          <option value="Premium Economy">Premium Economy</option>
                          <option value="Business Class">Business Class</option>
                          <option value="First Class">First Class</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {activeTab === 'hotels' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>DESTINATION CITY</label>
                        <input
                          type="text"
                          className="chat-input"
                          placeholder="e.g. Jaipur"
                          value={hotelCity}
                          onChange={(e) => setHotelCity(e.target.value)}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>CHECK-IN DATE</label>
                        <input
                          type="date"
                          className="chat-input"
                          value={checkIn}
                          onChange={(e) => setCheckIn(e.target.value)}
                          style={{ width: '100%', color: 'white' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>CHECK-OUT DATE</label>
                        <input
                          type="date"
                          className="chat-input"
                          value={checkOut}
                          onChange={(e) => setCheckOut(e.target.value)}
                          style={{ width: '100%', color: 'white' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>GUESTS</label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          className="chat-input"
                          value={guests}
                          onChange={(e) => setGuests(Number(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                    </div>
                  )}

                  {activeTab === 'experiences' && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1.5rem' }}>
                      <div style={{ gridColumn: 'span 2' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>DESTINATION CITY</label>
                        <input
                          type="text"
                          className="chat-input"
                          placeholder="e.g. Varanasi"
                          value={expCity}
                          onChange={(e) => setExpCity(e.target.value)}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>DATE</label>
                        <input
                          type="date"
                          className="chat-input"
                          value={expDate}
                          onChange={(e) => setExpDate(e.target.value)}
                          style={{ width: '100%', color: 'white' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>PEOPLE (GUESTS)</label>
                        <input
                          type="number"
                          min="1"
                          max="10"
                          className="chat-input"
                          value={guests}
                          onChange={(e) => setGuests(Number(e.target.value))}
                          style={{ width: '100%' }}
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-main btn-solid"
                    style={{ width: '100%', marginTop: '2rem', justifyContent: 'center', background: 'var(--accent)' }}
                  >
                    {loading ? 'Searching...' : `Search ${activeTab === 'flights' ? 'Flights' : activeTab === 'hotels' ? 'Hotels' : 'Experiences'}`}
                  </button>
                </form>
              </div>

              {/* Error Message */}
              {error && (
                <div className="glass-effect animate-fade" style={{ padding: '2rem', textAlign: 'center', color: '#ff6b6b', maxWidth: '600px', margin: '0 auto 2rem' }}>
                  <span>⚠️</span> {error}
                </div>
              )}

              {/* SEARCH RESULTS VIEW */}
              {searched && !loading && (
                <div className="results-wrapper">
                  <h2 style={{ fontSize: '1.75rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                    Available Offers for You
                  </h2>


                  {activeTab === 'flights' && (
                    flights.length === 0 ? (
                      <div className="glass-effect" style={{ padding: '3rem', textAlign: 'center' }}>
                        <h3>No direct flights found.</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Try checking major airport cities like Delhi, Mumbai, or Jaipur.</p>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', maxWidth: '850px', margin: '0 auto' }}>
                        {flights.map((flight) => (
                          <div
                            key={flight.id}
                            className={`glass-effect ${selectedFlight?.id === flight.id ? 'active-booking-card' : ''}`}
                            style={{
                              padding: '1.5rem 2rem',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'between',
                              flexWrap: 'wrap',
                              gap: '1.5rem',
                              border: selectedFlight?.id === flight.id ? '2px solid var(--accent)' : '1px solid var(--glass-border)',
                              background: selectedFlight?.id === flight.id ? 'rgba(20, 184, 166, 0.05)' : 'var(--bg-card)'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', width: '200px' }}>
                              <span style={{ fontSize: '2rem' }}>{flight.logo}</span>
                              <div>
                                <div style={{ fontWeight: 'bold' }}>{flight.airline}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{flight.code}</div>
                              </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1.5rem', flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                              <div style={{ textAlign: 'right' }}>
                                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{flight.departure}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{flight.from}</div>
                              </div>
                              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '100px' }}>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{flight.duration}</div>
                                <div style={{ height: '2px', background: 'var(--glass-border)', width: '100%', position: 'relative', margin: '0.25rem 0' }}>
                                  <span style={{ position: 'absolute', top: '-5px', left: '50%', transform: 'translateX(-50%)' }}>✈️</span>
                                </div>
                                <div style={{ fontSize: '0.75rem', color: 'var(--accent)' }}>{flight.stops === 0 ? 'Non-Stop' : '1 Stop'}</div>
                              </div>
                              <div>
                                <div style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>{flight.arrival}</div>
                                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{flight.to}</div>
                              </div>
                            </div>

                            <div style={{ textAlign: 'right', minWidth: '150px' }}>
                              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--accent)' }}>₹{flight.price.toLocaleString('en-IN')}</div>
                              <button
                                onClick={() => setSelectedFlight(flight)}
                                className="btn-main btn-solid"
                                style={{
                                  padding: '0.5rem 1.25rem',
                                  fontSize: '0.85rem',
                                  marginTop: '0.5rem',
                                  background: selectedFlight?.id === flight.id ? 'var(--accent)' : 'var(--primary)'
                                }}
                              >
                                {selectedFlight?.id === flight.id ? '✓ Selected' : 'Select Flight'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  )}

                  {activeTab === 'hotels' && (
                    hotels.length === 0 ? (
                      <div className="glass-effect" style={{ padding: '3rem', textAlign: 'center' }}>
                        <h3>No accommodations found.</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Try typing standard tourist spots like Jaipur, Udaipur, or Delhi.</p>
                      </div>
                    ) : (
                      <div className="food-grid">
                        {hotels.map((hotel) => (
                          <div
                            key={hotel.id}
                            className="food-card"
                            style={{
                              border: selectedHotel?.id === hotel.id ? '2px solid var(--accent)' : '1px solid var(--glass-border)',
                              transform: selectedHotel?.id === hotel.id ? 'translateY(-5px)' : 'none'
                            }}
                          >
                            <img className="food-card-img" src={hotel.image} alt={hotel.name} />
                            <div className="food-card-body">
                              <div className="food-card-tag" style={{ background: 'rgba(20, 184, 166, 0.1)', color: 'var(--accent)' }}>
                                {hotel.type}
                              </div>
                              <h3 className="food-card-title">{hotel.name}</h3>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>📍 {hotel.location}</p>
                              
                              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                                {hotel.amenities.map((amenity, idx) => (
                                  <span
                                    key={idx}
                                    style={{
                                      fontSize: '0.75rem',
                                      padding: '0.2rem 0.5rem',
                                      borderRadius: '6px',
                                      background: 'rgba(255, 255, 255, 0.05)',
                                      border: '1px solid var(--glass-border)',
                                      color: 'var(--text-muted)'
                                    }}
                                  >
                                    {amenity}
                                  </span>
                                ))}
                              </div>

                              <div className="food-card-meta">
                                <div className="food-rating">⭐ {hotel.rating}</div>
                                <div style={{ textAlign: 'right' }}>
                                  <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--accent)' }}>₹{hotel.price.toLocaleString('en-IN')}<span style={{ fontSize: '0.8rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>/night</span></div>
                                </div>
                              </div>

                              <button
                                onClick={() => setSelectedHotel(hotel)}
                                className="btn-main btn-solid"
                                style={{
                                  width: '100%',
                                  marginTop: '1.5rem',
                                  justifyContent: 'center',
                                  background: selectedHotel?.id === hotel.id ? 'var(--accent)' : 'var(--primary)'
                                }}
                              >
                                {selectedHotel?.id === hotel.id ? '✓ Selected' : 'Select Hotel'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  )}

                  {activeTab === 'experiences' && (
                    experiences.length === 0 ? (
                      <div className="glass-effect" style={{ padding: '3rem', textAlign: 'center' }}>
                        <h3>No cultural experiences found.</h3>
                        <p style={{ color: 'var(--text-muted)' }}>Try checking standard cultural cities like Varanasi, Jaipur, Udaipur, or Kochi.</p>
                      </div>
                    ) : (
                      <div className="food-grid">
                        {experiences.map((exp) => (
                          <div
                            key={exp.id}
                            className="food-card"
                            style={{
                              border: selectedExperience?.id === exp.id ? '2px solid var(--accent)' : '1px solid var(--glass-border)',
                              transform: selectedExperience?.id === exp.id ? 'translateY(-5px)' : 'none'
                            }}
                          >
                            <img className="food-card-img" src={exp.image} alt={exp.name} />
                            <div className="food-card-body">
                              <div className="food-card-tag" style={{ background: 'rgba(255, 153, 51, 0.1)', color: 'var(--secondary)' }}>
                                {exp.type}
                              </div>
                              <h3 className="food-card-title">{exp.name}</h3>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>⏳ Duration: {exp.duration}</p>
                              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>📍 {exp.location}</p>
                              
                              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                                {exp.highlights.map((highlight, idx) => (
                                  <span
                                    key={idx}
                                    style={{
                                      fontSize: '0.75rem',
                                      padding: '0.2rem 0.5rem',
                                      borderRadius: '6px',
                                      background: 'rgba(20, 184, 166, 0.05)',
                                      border: '1px solid rgba(20, 184, 166, 0.15)',
                                      color: 'var(--accent)'
                                    }}
                                  >
                                    ✓ {highlight}
                                  </span>
                                ))}
                              </div>

                              <div className="food-card-meta">
                                <div className="food-rating">⭐ {exp.rating}</div>
                                <div style={{ textAlign: 'right' }}>
                                  <div style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--accent)' }}>₹{exp.price.toLocaleString('en-IN')}<span style={{ fontSize: '0.8rem', fontWeight: 'normal', color: 'var(--text-muted)' }}>/person</span></div>
                                </div>
                              </div>

                              <button
                                onClick={() => setSelectedExperience(exp)}
                                className="btn-main btn-solid"
                                style={{
                                  width: '100%',
                                  marginTop: '1.5rem',
                                  justifyContent: 'center',
                                  background: selectedExperience?.id === exp.id ? 'var(--accent)' : 'var(--primary)'
                                }}
                              >
                                {selectedExperience?.id === exp.id ? '✓ Selected' : 'Select Experience'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              )}

              {/* INTERACTIVE SEAT SELECTOR FOR FLIGHTS */}
              {selectedFlight && activeTab === 'flights' && (
                <div className="glass-effect animate-fade" style={{ padding: '3rem', maxWidth: '650px', margin: '4rem auto 0', textAlign: 'center' }}>
                  <span className="hero-badge" style={{ color: 'var(--secondary)', borderColor: 'rgba(255,153,51,0.3)' }}>Cabin Map</span>
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Choose Your Seat</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '2rem' }}>
                    Select a seat below. Exit row seats provide extra legroom.
                  </p>

                  {/* Seating Legend */}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', fontSize: '0.85rem', marginBottom: '2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: '18px', height: '18px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '4px' }}></div>
                      <span>Available</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: '18px', height: '18px', background: '#334155', borderRadius: '4px' }}></div>
                      <span>Occupied</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <div style={{ width: '18px', height: '18px', background: 'var(--accent)', borderRadius: '4px' }}></div>
                      <span>Selected</span>
                    </div>
                  </div>

                  {/* Cabin Grid Layout */}
                  <div style={{
                    background: 'rgba(15, 23, 42, 0.9)',
                    padding: '2rem',
                    borderRadius: '24px',
                    border: '1px solid var(--glass-border)',
                    display: 'inline-block',
                    margin: '0 auto 2rem'
                  }}>
                    {/* Nose overlay */}
                    <div style={{ height: '40px', borderBottom: '2px dashed var(--glass-border)', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                      ✈️ PILOT CABIN AHEAD
                    </div>

                    {/* Rows Grid */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                      {[1, 2, 3, 4, 5, 12, 14, 15].map((row) => (
                        <div key={row} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                          {/* Left seats A, B, C */}
                          {['A', 'B', 'C'].map((col) => {
                            const seat = `${row}${col}`;
                            const isOccupied = occupiedSeats.includes(seat);
                            const isSelected = selectedSeat === seat;
                            return (
                              <button
                                key={col}
                                disabled={isOccupied}
                                onClick={() => setSelectedSeat(seat)}
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '6px',
                                  fontSize: '0.75rem',
                                  fontWeight: 'bold',
                                  border: isSelected ? '2px solid #fff' : '1px solid var(--glass-border)',
                                  background: isSelected ? 'var(--accent)' : isOccupied ? '#334155' : 'rgba(255,255,255,0.03)',
                                  color: isOccupied ? 'rgba(255,255,255,0.1)' : 'white',
                                  cursor: isOccupied ? 'not-allowed' : 'pointer',
                                  transition: 'all 0.2s'
                                }}
                              >
                                {col}
                              </button>
                            );
                          })}

                          {/* Row Label */}
                          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', minWidth: '24px', textAlign: 'center', fontWeight: 'bold' }}>
                            {row}
                          </span>

                          {/* Right seats D, E, F */}
                          {['D', 'E', 'F'].map((col) => {
                            const seat = `${row}${col}`;
                            const isOccupied = occupiedSeats.includes(seat);
                            const isSelected = selectedSeat === seat;
                            return (
                              <button
                                key={col}
                                disabled={isOccupied}
                                onClick={() => setSelectedSeat(seat)}
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '6px',
                                  fontSize: '0.75rem',
                                  fontWeight: 'bold',
                                  border: isSelected ? '2px solid #fff' : '1px solid var(--glass-border)',
                                  background: isSelected ? 'var(--accent)' : isOccupied ? '#334155' : 'rgba(255,255,255,0.03)',
                                  color: isOccupied ? 'rgba(255,255,255,0.1)' : 'white',
                                  cursor: isOccupied ? 'not-allowed' : 'pointer',
                                  transition: 'all 0.2s'
                                }}
                              >
                                {col}
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>
                  </div>

                  {selectedSeat && (
                    <div className="animate-fade" style={{ marginTop: '1.5rem' }}>
                      <p style={{ fontWeight: 'bold' }}>
                        Seat Selected: <span style={{ color: 'var(--accent)' }}>{selectedSeat}</span> ({getSeatLabel(selectedSeat)})
                      </p>
                      <button
                        onClick={() => { setError(''); setWizardStep('details'); }}
                        className="btn-main btn-solid"
                        style={{ marginTop: '1.5rem', background: 'var(--accent)', padding: '0.75rem 2rem' }}
                      >
                        Proceed to Traveler Details
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* HOTEL CONFIRMATION & UPGRADES / ADDONS SCREEN */}
              {selectedHotel && activeTab === 'hotels' && (
                <div className="glass-effect animate-fade" style={{ padding: '3rem', maxWidth: '700px', margin: '4rem auto 0' }}>
                  <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <span className="hero-badge" style={{ color: 'var(--secondary)', borderColor: 'rgba(255,153,51,0.3)' }}>Customize Your Stay</span>
                    <h2 style={{ fontSize: '1.75rem', marginTop: '0.5rem' }}>{selectedHotel.name}</h2>
                    <p style={{ color: 'var(--text-muted)' }}>Stay Duration: <strong>{getNights()} Nights</strong> (check-in {checkIn} to {checkOut})</p>
                  </div>

                  {/* Room Upgrades Selector */}
                  <div style={{ marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'white' }}>Select Room Category</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                      <div 
                        onClick={() => setHotelUpgrade('standard')}
                        style={{ 
                          padding: '1.25rem', 
                          border: hotelUpgrade === 'standard' ? '2px solid var(--accent)' : '1px solid var(--glass-border)', 
                          borderRadius: '16px', 
                          background: hotelUpgrade === 'standard' ? 'rgba(20, 184, 166, 0.05)' : 'rgba(255,255,255,0.01)', 
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        <div style={{ fontWeight: 'bold' }}>Standard Room</div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.25rem' }}>Included</div>
                      </div>
                      <div 
                        onClick={() => setHotelUpgrade('deluxe')}
                        style={{ 
                          padding: '1.25rem', 
                          border: hotelUpgrade === 'deluxe' ? '2px solid var(--accent)' : '1px solid var(--glass-border)', 
                          borderRadius: '16px', 
                          background: hotelUpgrade === 'deluxe' ? 'rgba(20, 184, 166, 0.05)' : 'rgba(255,255,255,0.01)', 
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        <div style={{ fontWeight: 'bold' }}>Deluxe Suite</div>
                        <div style={{ color: 'var(--accent)', fontSize: '0.8rem', marginTop: '0.25rem' }}>+₹2,500 / night</div>
                      </div>
                      <div 
                        onClick={() => setHotelUpgrade('presidential')}
                        style={{ 
                          padding: '1.25rem', 
                          border: hotelUpgrade === 'presidential' ? '2px solid var(--accent)' : '1px solid var(--glass-border)', 
                          borderRadius: '16px', 
                          background: hotelUpgrade === 'presidential' ? 'rgba(20, 184, 166, 0.05)' : 'rgba(255,255,255,0.01)', 
                          cursor: 'pointer',
                          textAlign: 'center'
                        }}
                      >
                        <div style={{ fontWeight: 'bold' }}>Presidential Suite</div>
                        <div style={{ color: 'var(--accent)', fontSize: '0.8rem', marginTop: '0.25rem' }}>+₹8,000 / night</div>
                      </div>
                    </div>
                  </div>

                  {/* Add-ons Checklist */}
                  <div style={{ marginBottom: '2.5rem' }}>
                    <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem', color: 'white' }}>Choose Stay Add-ons</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', justifyItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid var(--glass-border)', borderRadius: '12px', background: 'rgba(255,255,255,0.01)', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={hotelAddons.breakfast} 
                          onChange={(e) => setHotelAddons({ ...hotelAddons, breakfast: e.target.checked })}
                          style={{ width: '18px', height: '18px', accentColor: 'var(--accent)' }}
                        />
                        <div style={{ flex: 1 }}>
                          <span style={{ fontWeight: 'bold' }}>Buffet Breakfast Package</span>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Top rated breakfast spread for {guests} travelers.</p>
                        </div>
                        <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>+₹600 / person / day</span>
                      </label>

                      <label style={{ display: 'flex', alignItems: 'center', justifyItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid var(--glass-border)', borderRadius: '12px', background: 'rgba(255,255,255,0.01)', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={hotelAddons.cab} 
                          onChange={(e) => setHotelAddons({ ...hotelAddons, cab: e.target.checked })}
                          style={{ width: '18px', height: '18px', accentColor: 'var(--accent)' }}
                        />
                        <div style={{ flex: 1 }}>
                          <span style={{ fontWeight: 'bold' }}>Private Airport/Station Cab Transfer</span>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Chauffeur pickup from arrival terminal to hotel.</p>
                        </div>
                        <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>+₹1,500 (one-way)</span>
                      </label>

                      <label style={{ display: 'flex', alignItems: 'center', justifyItems: 'center', gap: '1rem', padding: '1rem', border: '1px solid var(--glass-border)', borderRadius: '12px', background: 'rgba(255,255,255,0.01)', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={hotelAddons.spa} 
                          onChange={(e) => setHotelAddons({ ...hotelAddons, spa: e.target.checked })}
                          style={{ width: '18px', height: '18px', accentColor: 'var(--accent)' }}
                        />
                        <div style={{ flex: 1 }}>
                          <span style={{ fontWeight: 'bold' }}>Traditional Ayurveda Spa Massage</span>
                          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>60-minute relaxing session for one guest.</p>
                        </div>
                        <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>+₹3,000 (flat)</span>
                      </label>
                    </div>
                  </div>

                  {/* Cost breakdown summary */}
                  <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--glass-border)', marginBottom: '2rem' }}>
                    <h3 style={{ fontSize: '1rem', marginBottom: '1rem' }}>Pricing Summary</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.9rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Base Lodging (x{getNights()} Nights)</span>
                        <span>₹{((selectedHotel.price + (hotelUpgrade === 'deluxe' ? 2500 : hotelUpgrade === 'presidential' ? 8000 : 0)) * getNights()).toLocaleString('en-IN')}</span>
                      </div>
                      {hotelAddons.breakfast && (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Buffet Breakfast Package</span>
                          <span>₹{(600 * guests * getNights()).toLocaleString('en-IN')}</span>
                        </div>
                      )}
                      {hotelAddons.cab && (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Airport Cab Pickup</span>
                          <span>₹1,500</span>
                        </div>
                      )}
                      {hotelAddons.spa && (
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                          <span style={{ color: 'var(--text-muted)' }}>Traditional Spa Package</span>
                          <span>₹3,000</span>
                        </div>
                      )}
                      <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--glass-border)', marginTop: '0.75rem', paddingTop: '0.75rem', fontSize: '1.15rem', fontWeight: 'bold' }}>
                        <span>Total Stay Cost</span>
                        <span style={{ color: 'var(--accent)' }}>₹{getBookingTotal().toLocaleString('en-IN')}</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => { setError(''); setWizardStep('details'); }}
                    className="btn-main btn-solid"
                    style={{ background: 'var(--accent)', padding: '0.8rem 2rem', width: '100%', justifyContent: 'center' }}
                  >
                    Enter Guest Details
                  </button>
                </div>
              )}

              {/* EXPERIENCES CONFIRMATION SCREEN */}
              {selectedExperience && activeTab === 'experiences' && (
                <div className="glass-effect animate-fade" style={{ padding: '3rem', maxWidth: '650px', margin: '4rem auto 0', textAlign: 'center' }}>
                  <span className="hero-badge" style={{ color: 'var(--secondary)', borderColor: 'rgba(255,153,51,0.3)' }}>Activity Confirmed</span>
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', marginTop: '0.5rem' }}>{selectedExperience.name}</h2>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                    Scheduled for <strong>{expDate}</strong> with <strong>{guests} Travelers</strong>
                  </p>

                  <div style={{ margin: '2rem 0', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--glass-border)', padding: '1.5rem', borderRadius: '16px', textAlign: 'left' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span>Ticket Price (x{guests} travelers)</span>
                      <span>₹{(selectedExperience.price * guests).toLocaleString('en-IN')}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--glass-border)', paddingTop: '0.75rem', marginTop: '0.75rem', fontWeight: 'bold', fontSize: '1.15rem' }}>
                      <span>Grand Total</span>
                      <span style={{ color: 'var(--accent)' }}>₹{getBookingTotal().toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => { setError(''); setWizardStep('details'); }}
                    className="btn-main btn-solid"
                    style={{ background: 'var(--accent)', padding: '0.75rem 2rem', width: '100%', justifyContent: 'center' }}
                  >
                    Enter Traveler Details
                  </button>
                </div>
              )}
            </>
          )}

          {/* WIZARD STEP 2: TRAVELER DETAILS */}
          {wizardStep === 'details' && (
            <div className="glass-effect animate-fade" style={{ padding: '3rem', maxWidth: '600px', margin: '0 auto' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>
                {activeTab === 'flights' ? 'Passenger Information' : 'Primary Guest Information'}
              </h2>
              
              <form onSubmit={handleDetailsSubmit}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>FULL NAME</label>
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      className="chat-input"
                      value={passengers.name}
                      onChange={(e) => setPassengers({ ...passengers, name: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>EMAIL ADDRESS</label>
                    <input
                      type="email"
                      required
                      placeholder="john@example.com"
                      className="chat-input"
                      value={passengers.email}
                      onChange={(e) => setPassengers({ ...passengers, email: e.target.value })}
                      style={{ width: '100%' }}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>PHONE NUMBER</label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 XXXXX XXXXX"
                        className="chat-input"
                        value={passengers.phone}
                        onChange={(e) => setPassengers({ ...passengers, phone: e.target.value })}
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>AGE</label>
                      <input
                        type="number"
                        min="1"
                        placeholder="25"
                        className="chat-input"
                        value={passengers.age}
                        onChange={(e) => setPassengers({ ...passengers, age: e.target.value })}
                        style={{ width: '100%' }}
                      />
                    </div>
                  </div>
                </div>

                {error && <div style={{ color: '#ff6b6b', marginTop: '1.5rem', textAlign: 'center' }}>{error}</div>}

                <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                  <button
                    type="button"
                    className="btn-main btn-glass"
                    onClick={() => setWizardStep('search')}
                    style={{ flex: 1, justifyContent: 'center' }}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="btn-main btn-solid"
                    style={{ flex: 2, justifyContent: 'center', background: 'var(--accent)' }}
                  >
                    Proceed to Payment
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* WIZARD STEP 3: PAYMENT SIMULATION */}
          {wizardStep === 'payment' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2.5rem', maxWidth: '900px', margin: '0 auto' }}>
              
              {/* Credit Card Input */}
              <div className="glass-effect animate-fade" style={{ padding: '3rem' }}>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', textAlign: 'center' }}>Secure Check-Out</h2>
                <form onSubmit={handlePaymentSubmit}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                    <div>
                      <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>CARDHOLDER NAME</label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        className="chat-input"
                        value={cardInfo.holder}
                        onChange={(e) => setCardInfo({ ...cardInfo, holder: e.target.value.toUpperCase() })}
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                        <label style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>CARD NUMBER</label>
                        {getCardBrand(cardInfo.number) && (
                          <span style={{ 
                            fontSize: '0.75rem', 
                            background: 'var(--accent)', 
                            color: '#fff', 
                            padding: '0.15rem 0.5rem', 
                            borderRadius: '4px',
                            fontWeight: 'bold' 
                          }}>
                            {getCardBrand(cardInfo.number)}
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="XXXX XXXX XXXX XXXX"
                        className="chat-input"
                        value={cardInfo.number}
                        onChange={handleCardNumberChange}
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>EXPIRY DATE</label>
                        <input
                          type="text"
                          required
                          placeholder="MM/YY"
                          maxLength={5}
                          className="chat-input"
                          value={cardInfo.expiry}
                          onChange={(e) => setCardInfo({ ...cardInfo, expiry: e.target.value })}
                          style={{ width: '100%' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', marginBottom: '0.4rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>CVV</label>
                        <input
                          type="password"
                          required
                          maxLength={3}
                          placeholder="***"
                          className="chat-input"
                          value={cardInfo.cvv}
                          onChange={(e) => setCardInfo({ ...cardInfo, cvv: e.target.value.replace(/\D/g, '') })}
                          style={{ width: '100%' }}
                        />
                      </div>
                    </div>
                  </div>

                  {error && <div style={{ color: '#ff6b6b', marginTop: '1.5rem', textAlign: 'center' }}>{error}</div>}

                  <div style={{ display: 'flex', gap: '1rem', marginTop: '2.5rem' }}>
                    <button
                      type="button"
                      disabled={isPaying}
                      className="btn-main btn-glass"
                      onClick={() => setWizardStep('details')}
                      style={{ flex: 1, justifyContent: 'center' }}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={isPaying}
                      className="btn-main btn-solid"
                      style={{ flex: 2, justifyContent: 'center', background: 'var(--accent)' }}
                    >
                      {isPaying ? 'Simulating...' : `Pay ₹${getBookingTotal().toLocaleString('en-IN')}`}
                    </button>
                  </div>
                </form>
              </div>

              {/* Booking Summary Panel */}
              <div className="glass-effect animate-fade" style={{ padding: '3rem', alignSelf: 'start', borderLeft: '4px solid var(--accent)' }}>
                <h3 style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Summary Details</h3>
                
                {activeTab === 'flights' && selectedFlight && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Flight Code</span>
                      <span style={{ fontWeight: 'bold' }}>{selectedFlight.code}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Route</span>
                      <span>{selectedFlight.from} → {selectedFlight.to}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Date</span>
                      <span>{selectedFlight.date}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Seat Selection</span>
                      <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>{selectedSeat}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0', borderTop: '1px solid var(--glass-border)', marginTop: '1rem', fontSize: '1.2rem', fontWeight: 'bold' }}>
                      <span>Grand Total</span>
                      <span style={{ color: 'var(--accent)' }}>₹{getBookingTotal().toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}

                {activeTab === 'hotels' && selectedHotel && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Hotel Stay</span>
                      <span style={{ fontWeight: 'bold' }}>{selectedHotel.name}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Nights</span>
                      <span>{getNights()} Nights</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Room Class</span>
                      <span style={{ textTransform: 'capitalize' }}>{hotelUpgrade} Room</span>
                    </div>
                    {hotelAddons.breakfast && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>• Breakfast Package</span>
                        <span>Included</span>
                      </div>
                    )}
                    {hotelAddons.cab && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>• Airport Cab Pickup</span>
                        <span>Included</span>
                      </div>
                    )}
                    {hotelAddons.spa && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.85rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>• Spa Experience</span>
                        <span>Included</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0', borderTop: '1px solid var(--glass-border)', marginTop: '1rem', fontSize: '1.2rem', fontWeight: 'bold' }}>
                      <span>Grand Total</span>
                      <span style={{ color: 'var(--accent)' }}>₹{getBookingTotal().toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}

                {activeTab === 'experiences' && selectedExperience && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Experience</span>
                      <span style={{ fontWeight: 'bold' }}>{selectedExperience.name}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Duration</span>
                      <span>{selectedExperience.duration}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Travelers</span>
                      <span>{guests} Guest(s)</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0', borderTop: '1px solid var(--glass-border)', marginTop: '1rem', fontSize: '1.2rem', fontWeight: 'bold' }}>
                      <span>Grand Total</span>
                      <span style={{ color: 'var(--accent)' }}>₹{getBookingTotal().toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* WIZARD STEP 4: CONFIRMED E-VOUCHER RECEIPT */}
          {wizardStep === 'voucher' && bookingResponse && (
            <div className="glass-effect animate-fade" style={{ padding: '3.5rem', maxWidth: '650px', margin: '0 auto', borderTop: '8px solid var(--accent)' }}>
              <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <span style={{ fontSize: '3.5rem', display: 'block', color: 'var(--accent)', animation: 'pulse-glow 2s infinite' }}>✓</span>
                <h2 style={{ fontSize: '1.75rem', marginTop: '1rem' }}>Booking Confirmed!</h2>
                <p style={{ color: 'var(--text-muted)' }}>Confirmation Reference: <span style={{ fontWeight: 'bold', color: 'white' }}>{bookingResponse.bookingId}</span></p>
              </div>

              {/* Virtual boarding pass/voucher design */}
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                border: '2px dashed var(--glass-border)',
                padding: '2rem',
                borderRadius: '16px',
                marginBottom: '2rem',
                position: 'relative'
              }}>
                <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                  {activeTab === 'flights' ? '✈️ Boarding E-Voucher' : activeTab === 'hotels' ? '🏨 Hotel Lodging Voucher' : '🧭 Experience Entry Voucher'}
                </h3>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', fontSize: '0.9rem' }}>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>PRIMARY GUEST / PASSENGER</div>
                    <div style={{ fontWeight: 'bold', fontSize: '1.05rem', marginTop: '0.2rem' }}>{passengers.name}</div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>CONTACT INFO</div>
                    <div style={{ marginTop: '0.2rem' }}>{passengers.email}</div>
                    <div>{passengers.phone}</div>
                  </div>

                  {activeTab === 'flights' && selectedFlight && (
                    <>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>FLIGHT / DEPARTURE</div>
                        <div style={{ fontWeight: 'bold', marginTop: '0.2rem' }}>{selectedFlight.airline} ({selectedFlight.code})</div>
                        <div>{selectedFlight.from} → {selectedFlight.to}</div>
                        <div>{selectedFlight.date} at {selectedFlight.departure}</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>SEATING / CABIN</div>
                        <div style={{ fontWeight: 'bold', color: 'var(--accent)', marginTop: '0.2rem' }}>Seat {selectedSeat} ({cabinClass})</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Gate closes 45m prior</div>
                      </div>
                    </>
                  )}

                  {activeTab === 'hotels' && selectedHotel && (
                    <>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>ACCOMMODATION</div>
                        <div style={{ fontWeight: 'bold', marginTop: '0.2rem' }}>{selectedHotel.name}</div>
                        <div>Check-in: {checkIn}</div>
                        <div>Check-out: {checkOut}</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Duration: {getNights()} Nights</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>ROOM CATEGORY & ADDONS</div>
                        <div style={{ fontWeight: 'bold', color: 'var(--accent)', marginTop: '0.2rem' }}>{roomType}</div>
                        <div style={{ fontSize: '0.8rem' }}>{guests} Guest(s)</div>
                        {hotelAddons.breakfast && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>✓ Buffet Breakfast Package</div>}
                        {hotelAddons.cab && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>✓ Airport Cab Pickup</div>}
                        {hotelAddons.spa && <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>✓ Ayurvedic Spa Session</div>}
                      </div>
                    </>
                  )}

                  {activeTab === 'experiences' && selectedExperience && (
                    <>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>CULTURAL ACTIVITY</div>
                        <div style={{ fontWeight: 'bold', marginTop: '0.2rem' }}>{selectedExperience.name}</div>
                        <div>Date: {expDate}</div>
                        <div>Duration: {selectedExperience.duration}</div>
                      </div>
                      <div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>PEOPLE / ACTIVITY LOCATION</div>
                        <div style={{ fontWeight: 'bold', color: 'var(--accent)', marginTop: '0.2rem' }}>{guests} Traveler(s)</div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>📍 Location: {selectedExperience.location}</div>
                      </div>
                    </>
                  )}
                </div>

                {/* Total Paid */}
                <div style={{ borderTop: '1px solid var(--glass-border)', marginTop: '1.5rem', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Total Amount Paid (Simulator)</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: 'bold', color: 'var(--accent)' }}>₹{getBookingTotal().toLocaleString('en-IN')}</span>
                </div>

                {/* CSS Barcode Mockup */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: '2rem' }}>
                  <div style={{ display: 'flex', height: '40px', width: '220px', background: '#fff', padding: '4px', borderRadius: '4px', gap: '2px', justifyContent: 'center' }}>
                    {[3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3, 2, 3, 8, 4, 6, 2, 6].map((width, idx) => (
                      <div key={idx} style={{ background: '#000', width: `${width}px`, height: '100%' }}></div>
                    ))}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', letterSpacing: '2px' }}>{bookingResponse.bookingId}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  onClick={() => window.print()}
                  className="btn-main btn-glass"
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  🖨️ Print Ticket
                </button>
                <button
                  onClick={resetAll}
                  className="btn-main btn-solid"
                  style={{ flex: 1, justifyContent: 'center', background: 'var(--accent)' }}
                >
                  Book Another Stay
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
