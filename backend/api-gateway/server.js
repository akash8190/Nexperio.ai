const express = require("express");
const axios = require("axios");
const cors = require("cors");

const app = express();

// ─────────────────────────────────────────────────────────────────────────────
// Security: Hardened CORS — only allow the Vite dev frontend
// ─────────────────────────────────────────────────────────────────────────────
const ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://192.168.0.107:5173",  // LAN dev access
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (same-origin, mobile apps, curl, Postman)
    // and Vercel preview/production origins
    if (
      !origin ||
      ALLOWED_ORIGINS.includes(origin) ||
      /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(origin)
    ) {
      callback(null, true);
    } else {
      callback(new Error(`CORS policy: Origin ${origin} not allowed.`));
    }
  },
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type", "X-Forwarded-For"],
}));

// ─────────────────────────────────────────────────────────────────────────────
// Security: Request body size limit (8 KB max)
// ─────────────────────────────────────────────────────────────────────────────
app.use(express.json({ limit: "8kb" }));

// ─────────────────────────────────────────────────────────────────────────────
// Security: Hardened HTTP Headers
// ─────────────────────────────────────────────────────────────────────────────
const AI_SERVER = process.env.AI_SERVER_URL || "http://localhost:8000";

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "geolocation=(), microphone=(), camera=()");
  res.setHeader(
    "Content-Security-Policy",
    `default-src 'self'; connect-src 'self' ${AI_SERVER}`
  );
  // Remove fingerprinting header
  res.removeHeader("X-Powered-By");
  next();
});

// ─────────────────────────────────────────────────────────────────────────────
// Validation Helpers
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Validates a city name — only letters (including Devanagari), spaces,
 * hyphens, commas, and dots. 2–100 characters.
 */
function isValidCity(city) {
  if (!city || typeof city !== "string") return false;
  return /^[\u0900-\u097Fa-zA-Z\s\-,\.]{2,100}$/.test(city.trim());
}

/**
 * Validates a YYYY-MM-DD date string.
 */
function isValidDate(dateStr) {
  if (!dateStr) return true; // Optional params pass
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim());
}

/**
 * Validates distance as an integer between 1 and 50.
 */
function isValidDistance(dist) {
  const n = parseInt(dist, 10);
  return !isNaN(n) && n >= 1 && n <= 50;
}

/**
 * Sanitize error messages — never forward raw upstream errors to the client.
 */
function safeError(label) {
  return { error: `Failed to fetch ${label}. Please try again shortly.` };
}

/**
 * Middleware: validate a city path param.
 */
function validateCityParam(req, res, next) {
  const city = req.params.city;
  if (!isValidCity(city)) {
    return res.status(400).json({
      error: "Invalid city name. Only letters, spaces, hyphens, commas, and dots are allowed (2–100 characters).",
    });
  }
  next();
}

// ─────────────────────────────────────────────────────────────────────────────
// Routes — AI-powered (proxied to Python server with validated params)
// ─────────────────────────────────────────────────────────────────────────────

app.get("/food/:city", validateCityParam, async (req, res) => {
  try {
    const city = req.params.city.trim();
    const distance = req.query.distance || 5;
    if (!isValidDistance(distance)) {
      return res.status(400).json({ error: "Invalid distance. Must be 1–50." });
    }
    const response = await axios.get(`${AI_SERVER}/get_food?city=${encodeURIComponent(city)}&distance=${distance}`);
    res.json(response.data);
  } catch {
    res.status(500).json(safeError("food data"));
  }
});

app.get("/culture/:city", validateCityParam, async (req, res) => {
  try {
    const city = req.params.city.trim();
    const response = await axios.get(`${AI_SERVER}/get_culture?city=${encodeURIComponent(city)}`);
    res.json(response.data);
  } catch {
    res.status(500).json(safeError("culture data"));
  }
});

app.get("/street-food/:city", validateCityParam, async (req, res) => {
  try {
    const city = req.params.city.trim();
    const distance = req.query.distance || 5;
    if (!isValidDistance(distance)) {
      return res.status(400).json({ error: "Invalid distance. Must be 1–50." });
    }
    const response = await axios.get(`${AI_SERVER}/get_street_food?city=${encodeURIComponent(city)}&distance=${distance}`);
    res.json(response.data);
  } catch {
    res.status(500).json(safeError("street food data"));
  }
});

app.get("/videos/:city", validateCityParam, async (req, res) => {
  try {
    const city = req.params.city.trim();
    const response = await axios.get(`${AI_SERVER}/get_videos?city=${encodeURIComponent(city)}`);
    res.json(response.data);
  } catch {
    res.status(500).json(safeError("video data"));
  }
});

app.get("/reels/:city", validateCityParam, async (req, res) => {
  try {
    const city = req.params.city.trim();
    const response = await axios.get(`${AI_SERVER}/get_reels?city=${encodeURIComponent(city)}`);
    res.json(response.data);
  } catch {
    res.status(500).json(safeError("reels data"));
  }
});

app.post("/translate", async (req, res) => {
  try {
    const { text, target_language, source_language } = req.body;
    if (!text || typeof text !== "string" || text.trim().length < 1) {
      return res.status(400).json({ error: "Text is required and must be a non-empty string." });
    }
    if (text.length > 2000) {
      return res.status(400).json({ error: "Text too long. Maximum 2000 characters for translation." });
    }
    if (!target_language || typeof target_language !== "string") {
      return res.status(400).json({ error: "target_language is required." });
    }
    const response = await axios.post(`${AI_SERVER}/translate`, { text, target_language, source_language });
    res.json(response.data);
  } catch (err) {
    // Forward rate-limit errors from the AI server
    if (err.response && err.response.status === 429) {
      return res.status(429).json({ detail: err.response.data?.detail || "Too many translation requests. Please wait and try again." });
    }
    res.status(500).json(safeError("translation"));
  }
});

app.post("/chat", async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message || typeof message !== "string" || message.trim().length < 1) {
      return res.status(400).json({ error: "Message is required and must be a non-empty string." });
    }
    if (message.length > 1000) {
      return res.status(400).json({ error: "Message too long. Maximum 1000 characters." });
    }
    if (history !== undefined && !Array.isArray(history)) {
      return res.status(400).json({ error: "History must be an array." });
    }
    // Cap history at last 20 messages to prevent abuse
    const safeHistory = Array.isArray(history) ? history.slice(-20) : [];

    const response = await axios.post(`${AI_SERVER}/chat`, { message: message.trim(), history: safeHistory });
    res.json(response.data);
  } catch {
    res.status(500).json(safeError("chat"));
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// Routes — Mock Booking (local generators, no upstream proxy)
// ─────────────────────────────────────────────────────────────────────────────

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
  const flightCount = 4 + (seed % 4);
  
  for (let i = 0; i < flightCount; i++) {
    const airline = airlines[(seed + i) % airlines.length];
    const depHour = 6 + ((seed * (i + 1)) % 16);
    const depMin = ((seed + i) * 15) % 60;
    const durMin = 90 + ((seed * i) % 90);
    const depTime = `${String(depHour).padStart(2, '0')}:${String(depMin).padStart(2, '0')}`;
    
    const arrTotalMin = depHour * 60 + depMin + durMin;
    const arrHour = Math.floor(arrTotalMin / 60) % 24;
    const arrMin = arrTotalMin % 60;
    const arrTime = `${String(arrHour).padStart(2, '0')}:${String(arrMin).padStart(2, '0')}`;
    
    const price = 3200 + ((seed * (i + 2)) % 8800);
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
    const multiplier = 1 + ((seed % 5) - 2) * 0.05;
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
    const multiplier = 1 + ((seed % 3) - 1) * 0.05;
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
  if (!isValidCity(from) || !isValidCity(to)) {
    return res.status(400).json({ error: "Invalid city name for flight search." });
  }
  if (!isValidDate(date)) {
    return res.status(400).json({ error: "Invalid date format. Use YYYY-MM-DD." });
  }
  try {
    const flights = generateMockFlights(from, to, date);
    res.json({ flights });
  } catch {
    res.status(500).json(safeError("flights"));
  }
});

app.get("/hotels/search", (req, res) => {
  const { city } = req.query;
  if (!isValidCity(city)) {
    return res.status(400).json({ error: "Invalid city name for hotel search." });
  }
  try {
    const hotels = generateMockHotels(city);
    res.json({ hotels });
  } catch {
    res.status(500).json(safeError("hotels"));
  }
});

app.get("/experiences/search", (req, res) => {
  const { city } = req.query;
  if (!isValidCity(city)) {
    return res.status(400).json({ error: "Invalid city name for experience search." });
  }
  try {
    const experiences = generateMockExperiences(city);
    res.json({ experiences });
  } catch {
    res.status(500).json(safeError("experiences"));
  }
});

app.post("/bookings/create", (req, res) => {
  try {
    const bookingDetails = req.body;
    // Basic validation — ensure we have some booking info
    if (!bookingDetails || typeof bookingDetails !== "object") {
      return res.status(400).json({ error: "Invalid booking details." });
    }
    const ref = "XP-" + Math.floor(100000 + Math.random() * 900000);
    res.json({ 
      success: true, 
      bookingId: ref,
      details: bookingDetails,
      message: "Booking confirmed successfully! E-voucher generated."
    });
  } catch {
    res.status(500).json(safeError("booking"));
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", service: "api-gateway", security: "hardened" });
});

// ─────────────────────────────────────────────────────────────────────────────
// Global error handler — catch unhandled errors & never expose internals
// ─────────────────────────────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error("[Gateway Error]", err.message);
  res.status(500).json({ error: "An unexpected error occurred. Please try again." });
});

const PORT = process.env.PORT || 5000;
if (!process.env.VERCEL && require.main === module) {
  app.listen(PORT, () => {
    console.log(`API Gateway Running on http://localhost:${PORT} [Security: Hardened]`);
  });
}

module.exports = app;
