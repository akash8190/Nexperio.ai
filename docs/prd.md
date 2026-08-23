# 📄 Product Requirements Document (PRD)

## 📌 Project: Nexperio.ai (Xperio)
**Product Version**: 1.0 (MVP)  
**Author**: Engineering & Product Team  
**Status**: Approved & Live  

---

## 🎯 1. Executive Summary & Vision

**Nexperio.ai** is an AI-first travel, food, culture, and experience discovery platform built specifically for Indian travel. It bridges the gap between fragmented travel information and hyper-local authentic experiences across 100+ cities in India. 

By combining modern web tech (React 19 + Vite), microservice API gateways, and specialized AI Agents powered by Google's **Gemini 3.6 Flash** model, Nexperio delivers real-time recommendations for regional food, heritage monuments, street food lanes, cultural traditions, travel booking, and instant translation.

---

## 👥 2. Target Audience & User Personas

### Primary Users:
1. **Domestic Travelers & Explorers**: People looking for authentic local food spots, top attractions, and hassle-free trip planning within India.
2. **Culinary Enthusiasts ("Foodies")**: Travelers seeking iconic eateries, street food corners, and regional specialties (e.g. Hyderabadi Biryani, Awadhi Kebabs, Kathiyawadi Thali).
3. **International Tourists & Heritage Seekers**: Travelers looking for cultural context, heritage walks, and translation tools.

---

## 🛠️ 3. Core Functional Requirements & Feature Specifications

### 3.1. Food Journey Explorer (`/food`)
- **Requirement**: Allow users to search for dining options by city name and radius (2km, 3km, 5km, 10km).
- **Behavior**:
  - Auto-normalizes city queries across 100+ Indian cities.
  - Returns authentic dining spots with ratings, price tiers (₹ to ₹₹₹₹), addresses, Unsplash visual imagery, and direct **Google Maps** directions.
  - Implements an intelligent regional fallback engine for cities across all Indian states.

### 3.2. AI Travel Genie Chatbot (`AIChat.tsx`)
- **Requirement**: Interactive conversational AI assistant accessible across the site.
- **Engine**: Powered by **Gemini 3.6 Flash** via a Python FastAPI Model Context Protocol (MCP) server.
- **Functionality**:
  - Answers questions about travel itineraries, food recommendations, and cultural customs.
  - Uses automatic function calling (`recommend_food`, `explore_culture`, `explore_street_food`, `search_flights`, `search_hotels`).
  - Text-to-speech voice synthesis for listening to responses in Indian-accented English.

### 3.3. Culture & Heritage Explorer (`/culture`)
- **Requirement**: Showcase historic monuments, heritage walks, local traditions, and festivals.
- **Behavior**: Provides detailed cultural guides with curated photos and historical context.

### 3.4. Street Food Explorer (`/street-food`)
- **Requirement**: Highlight legendary street food hubs (e.g. Chandni Chowk, Manek Chowk, Sarafa Bazaar).
- **Behavior**: Provides stall-level recommendations and popular local delicacies.

### 3.5. Regional Language Translator (`/translator`)
- **Requirement**: Enable real-time phrase translation into major Indian languages (Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Punjabi, etc.).

### 3.6. City Video Reels & Gallery (`/videos`)
- **Requirement**: Visual travel discovery section featuring curated YouTube videos and short vertical reels for major cities.

### 3.7. Travel & Stay Booking Engine (`/booking`)
- **Requirement**: Mock search and booking for flights, hotels, and experiences with instant e-voucher confirmation generation.

---

## ⚙️ 4. Technical Architecture & Component Specs

```
[ Frontend: React 19 + Vite ] (Port 5173)
              │
              ▼ HTTP REST / JSON
[ API Gateway: Express 5 / Node.js ] (Port 5000)
              │
              ▼ FastAPI REST / JSON
[ AI Server: Python / Gemini 3.6 Flash ] (Port 8000)
```

- **Frontend**: Single Page Application (SPA) using React 19, TypeScript, React Router 7, and CSS Variables with a modern dark glassmorphism design system.
- **API Gateway**: Node.js microservice routing frontend requests, performing mock booking calculations, and aggregating AI outputs.
- **AI Server**: Python FastAPI web server running `chat_agent.py` and modular tool execution scripts (`food_recommender.py`, `culture_explorer.py`, `translator.py`).

---

## ⚡ 5. Non-Functional Requirements

| Metric | Target / SLA |
| :--- | :--- |
| **Page Load Time** | < 1.5 seconds (Vite SPA optimized) |
| **AI Chat Latency** | < 2.0 seconds response time |
| **Availability** | 99.9% uptime |
| **Responsiveness** | Fully mobile-responsive (320px to 4K displays) |
| **Security** | API Keys isolated in server-side `.env` files; ignored in Git |

---

## 📊 6. Key Performance Indicators (KPIs)

1. **User Engagement**: Average session duration and number of city searches per user.
2. **Chatbot Interaction Rate**: Number of queries answered per session by the AI Travel Genie.
3. **Conversion Rate**: Percentage of users completing mock booking flows.

---

## 🔮 7. Future Roadmap (Phase 2 & Phase 3)

- **Phase 2 (Q4 2026)**:
  - Live Google Places & TripAdvisor API integration.
  - Multi-city AI trip itinerary builder with drag-and-drop timeline.
  - User accounts and saved favorite itineraries.

- **Phase 3 (Q1 2027)**:
  - Real payment gateway integration (Razorpay/UPI) for actual bookings.
  - Native iOS and Android React Native mobile apps.
