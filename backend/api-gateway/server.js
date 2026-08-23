const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

const AI_SERVER = "http://localhost:8000";

app.get("/food/:city", async (req, res) => {
  try {
    const city = req.params.city;
    const distance = req.query.distance || 5;
    const response = await axios.get(`${AI_SERVER}/get_food?city=${city}&distance=${distance}`);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch food data" });
  }
});

app.get("/culture/:city", async (req, res) => {
  try {
    const city = req.params.city;
    const response = await axios.get(`${AI_SERVER}/get_culture?city=${city}`);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch culture data" });
  }
});

app.get("/street-food/:city", async (req, res) => {
  try {
    const city = req.params.city;
    const distance = req.query.distance || 5;
    const response = await axios.get(`${AI_SERVER}/get_street_food?city=${city}&distance=${distance}`);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch street food data" });
  }
});

app.get("/videos/:city", async (req, res) => {
  try {
    const city = req.params.city;
    const response = await axios.get(`${AI_SERVER}/get_videos?city=${city}`);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch video data" });
  }
});

app.get("/reels/:city", async (req, res) => {
  try {
    const city = req.params.city;
    const response = await axios.get(`${AI_SERVER}/get_reels?city=${city}`);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch reels data" });
  }
});

app.post("/translate", async (req, res) => {
  try {
    const response = await axios.post(`${AI_SERVER}/translate`, req.body);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to translate text" });
  }
});

app.post("/chat", async (req, res) => {
  try {
    const response = await axios.post(`${AI_SERVER}/chat`, req.body);
    res.json(response.data);
  } catch (err) {
    res.status(500).json({ error: "Failed to process chat" });
  }
});

// --- MOCK BOOKING GENERATORS & ROUTING ---

function generateMockFlights(from, to, dateStr) {
  const airlines = [
    { name: "IndiGo", code: "6E", logo: "✈️" },
    { name: "Air India", code: "AI", logo: "🇮🇳" },
    { name: "Vistara", code: "UK", logo: "✨" },
    { name: "Akasa Air", code: "QP", logo: "🧡" },
    { name: "SpiceJet", code: "SG", logo: "🌶️" }
  ];
  
  if (!from || !to) return [];
  
  const seed = (from + to + String(dateStr)).split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const flights = [];
  const flightCount = 4 + (seed % 4); // 4 to 7 flights
  
  for (let i = 0; i < flightCount; i++) {
    const airline = airlines[(seed + i) % airlines.length];
    const depHour = 6 + ((seed * (i + 1)) % 16); // between 06:00 and 22:00
    const depMin = ((seed + i) * 15) % 60;
    const durMin = 90 + ((seed * i) % 90); // 1.5 to 3 hours
    const depTime = `${String(depHour).padStart(2, '0')}:${String(depMin).padStart(2, '0')}`;
    
    const arrTotalMin = depHour * 60 + depMin + durMin;
    const arrHour = Math.floor(arrTotalMin / 60) % 24;
    const arrMin = arrTotalMin % 60;
    const arrTime = `${String(arrHour).padStart(2, '0')}:${String(arrMin).padStart(2, '0')}`;
    
    const price = 3200 + ((seed * (i + 2)) % 8800); // 3200 to 12000 INR
    const stops = (seed + i) % 5 === 0 ? 1 : 0;
    
    flights.push({
      id: `${airline.code}-${100 + ((seed + i) % 900)}`,
      airline: airline.name,
      code: `${airline.code}-${100 + ((seed + i) % 900)}`,
      logo: airline.logo,
      from: from.toUpperCase(),
      to: to.toUpperCase(),
      departure: depTime,
      arrival: arrTime,
      duration: `${Math.floor(durMin / 60)}h ${durMin % 60}m`,
      price,
      stops,
      date: dateStr
    });
  }
  return flights.sort((a, b) => a.price - b.price);
}

function generateMockHotels(city) {
  const hotelTemplates = [
    { name: "Taj Palace", rating: 4.9, price: 15500, type: "Luxury Hotel", image: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop", amenities: ["Spa", "Pool", "Fine Dining", "Gym", "Valet"] },
    { name: "The Oberoi Grand", rating: 4.8, price: 14200, type: "Luxury Resort", image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&auto=format&fit=crop", amenities: ["Spa", "Pool", "Lounge", "Free WiFi", "Butler Service"] },
    { name: "ITC Rajputana", rating: 4.7, price: 11800, type: "Heritage Hotel", image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=600&auto=format&fit=crop", amenities: ["Heritage Walk", "Royal Dining", "Pool", "Bar", "Spa"] },
    { name: "Radisson Blu", rating: 4.5, price: 7200, type: "Premium Business Hotel", image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&auto=format&fit=crop", amenities: ["Free WiFi", "Gym", "Breakfast Buffet", "Meeting Rooms"] },
    { name: "Novotel City Center", rating: 4.3, price: 5800, type: "Modern Business Hotel", image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?w=600&auto=format&fit=crop", amenities: ["Free WiFi", "Rooftop Pool", "Cafe", "Gym"] },
    { name: "Zostel Hostel & Cafe", rating: 4.6, price: 1200, type: "Boutique Hostel", image: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&auto=format&fit=crop", amenities: ["Social Lounge", "Cafe", "Free WiFi", "Shared Kitchen", "Activities"] },
    { name: "Ginger Hotel", rating: 4.0, price: 3400, type: "Budget Stay", image: "https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600&auto=format&fit=crop", amenities: ["Free WiFi", "Restaurant", "Laundry Service", "AC"] },
    { name: "Lemon Tree Premier", rating: 4.4, price: 5100, type: "Midscale Hotel", image: "https://images.unsplash.com/photo-1568495248636-6432b97bd949?w=600&auto=format&fit=crop", amenities: ["Pool", "Free WiFi", "Bar", "Spa", "Pet Friendly"] }
  ];
  
  if (!city) return [];
  const seed = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  
  const hotels = hotelTemplates.map((h, idx) => {
    const multiplier = 1 + ((seed % 5) - 2) * 0.05; // -10% to +10%
    const price = Math.round(h.price * multiplier);
    const rating = Math.min(5.0, Math.max(3.5, Number((h.rating + ((seed % 3) - 1) * 0.1).toFixed(1))));
    
    return {
      id: `${city.substring(0,3).toUpperCase()}-${100 + idx}`,
      name: `${h.name} ${city}`,
      rating,
      price,
      type: h.type,
      image: h.image,
      amenities: h.amenities,
      location: `${1 + (seed % 5)}km from city center, ${city}`
    };
  });
  
  return hotels.sort((a, b) => b.rating - a.rating);
}

function generateMockExperiences(city) {
  const templates = [
    { name: "Heritage Walk & Palace Tour", rating: 4.8, price: 1200, type: "Cultural Tour", image: "https://images.unsplash.com/photo-1598890777032-bde835ba27c2?w=600&auto=format&fit=crop", duration: "3 hours", highlights: ["Royal Architectures", "Live Guide", "Monument Entries"] },
    { name: "Traditional Cooking Masterclass", rating: 4.9, price: 2500, type: "Food Experience", image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=600&auto=format&fit=crop", duration: "4 hours", highlights: ["Spices Tasting", "3-Course Lunch", "Recipe Book"] },
    { name: "Handicrafts & Pottery Workshop", rating: 4.6, price: 1500, type: "Arts & Crafts", image: "https://images.unsplash.com/photo-1565192647048-f997ded87958?w=600&auto=format&fit=crop", duration: "2.5 hours", highlights: ["Clay Spinning", "Souvenir Painting", "Artisan Meet"] },
    { name: "Spiritual Temples & Sacred Trail", rating: 4.7, price: 950, type: "Spiritual Tour", image: "https://images.unsplash.com/photo-1602643163983-ed0babc39797?w=600&auto=format&fit=crop", duration: "3 hours", highlights: ["Ritual Sightings", "Local Legends", "Blessed Sweets"] },
    { name: "Folk Music & Puppetry Evening", rating: 4.9, price: 1800, type: "Entertainment", image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&auto=format&fit=crop", duration: "2 hours", highlights: ["Traditional Instruments", "Puppet Show", "High Tea"] }
  ];

  if (!city) return [];
  const seed = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const experiences = templates.map((exp, idx) => {
    const multiplier = 1 + ((seed % 3) - 1) * 0.05; // -5% to +5%
    const price = Math.round(exp.price * multiplier);
    const rating = Math.min(5.0, Math.max(4.0, Number((exp.rating + ((seed % 3) - 1) * 0.05).toFixed(1))));

    return {
      id: `EXP-${city.substring(0,3).toUpperCase()}-${100 + idx}`,
      name: `${city} ${exp.name}`,
      rating,
      price,
      type: exp.type,
      image: exp.image,
      duration: exp.duration,
      highlights: exp.highlights,
      location: `Local Hub, ${city}`
    };
  });

  return experiences.sort((a, b) => b.rating - a.rating);
}

app.get("/flights/search", (req, res) => {
  const { from, to, date } = req.query;
  try {
    const flights = generateMockFlights(from, to, date);
    res.json({ flights });
  } catch (err) {
    res.status(500).json({ error: "Failed to search flights" });
  }
});

app.get("/hotels/search", (req, res) => {
  const { city } = req.query;
  try {
    const hotels = generateMockHotels(city);
    res.json({ hotels });
  } catch (err) {
    res.status(500).json({ error: "Failed to search hotels" });
  }
});

app.get("/experiences/search", (req, res) => {
  const { city } = req.query;
  try {
    const experiences = generateMockExperiences(city);
    res.json({ experiences });
  } catch (err) {
    res.status(500).json({ error: "Failed to search experiences" });
  }
});

app.post("/bookings/create", (req, res) => {
  try {
    const bookingDetails = req.body;
    // Generate a random booking confirmation reference
    const ref = "XP-" + Math.floor(100000 + Math.random() * 900000);
    res.json({ 
      success: true, 
      bookingId: ref,
      details: bookingDetails,
      message: "Booking confirmed successfully! E-voucher generated."
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to create booking" });
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "api-gateway" });
});

app.listen(5000, () => {
  console.log("API Gateway Running on http://localhost:5000");
});
