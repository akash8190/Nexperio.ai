# 🌟 Nexperio.ai

> **Next-Generation AI-Powered Indian Travel, Food, Culture & Experiences Platform**

[![React](https://img.shields.io/badge/Frontend-React_19-blue.svg)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Build_Tool-Vite-646CFF.svg)](https://vitejs.dev/)
[![Node.js](https://img.shields.io/badge/API_Gateway-Node.js_Express-green.svg)](https://nodejs.org/)
[![FastAPI](https://img.shields.io/badge/AI_Server-FastAPI-009688.svg)](https://fastapi.tiangolo.com/)
[![Gemini API](https://img.shields.io/badge/AI_Engine-Gemini_3.6_Flash-orange.svg)](https://ai.google.dev/)

---

## 📌 Overview

**Nexperio.ai** (Xperio) is a full-stack, AI-native web application designed to showcase the vibrant diversity of India—from iconic culinary landmarks to rich heritage, street food, regional travel guides, and real-time AI assistance.

Built with a modular microservices-oriented architecture, Nexperio connects a **React 19 + Vite Frontend**, a **Node.js/Express API Gateway**, and a **Python FastAPI AI Server** integrated with Google's Gemini models and custom Model Context Protocol (MCP) tools.

---

## ✨ Key Features

### 🍲 1. Food Journey Explorer
- Discover curated, authentic dining spots across **100+ cities in India** (Bangalore, Hyderabad, Mumbai, Delhi, Lucknow, Amritsar, Varanasi, Chennai, Kolkata, Jaipur, Goa, and more).
- Intelligent regional fallback engine that auto-detects city locations and presents authentic local thalis, tiffins, and iconic food hubs.
- Direct links to view locations on **Google Maps**.

### 🤖 2. AI Travel Genie (Interactive Chatbot)
- Context-aware travel assistant powered by **Gemini 3.6 Flash**.
- Integrated with automated tool-calling capabilities (`recommend_food`, `explore_culture`, `explore_street_food`, `search_flights`, `search_hotels`, `fetch_city_videos`).
- Text-to-speech voice playback for AI responses in Indian accent voices.

### 🏰 3. Culture & Heritage Explorer
- Explore historic monuments, festivals, art forms, and local traditions.
- Curated heritage walks and cultural highlights for top destinations.

### 🍜 4. Street Food Explorer
- Find iconic street food lanes, night markets, and local snacks (e.g. Chandni Chowk in Delhi, Manek Chowk in Ahmedabad, Sarafa Bazaar in Indore).

### 🗣️ 5. Regional Travel Translator
- Translate phrases into multiple Indian regional languages (Hindi, Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Punjabi, Malayalam, etc.).

### 🎥 6. City Video & Reels Gallery
- Dynamic video galleries and short reels showcasing city attractions, food walks, and travel vlogs.

### ✈️ 7. Flights, Hotels & Experiences Booking
- Search flights, hotels, and local experience packages with instant mock e-voucher generation.

---

## 🛠️ Architecture & Tech Stack

### 📂 Directory Structure

```
xperio/
├── ai/                         # Python AI Server & Intelligence Layer
│   ├── mcp-server/             # FastAPI Server & Gemini Model Context Tools
│   │   ├── http_server.py      # Main FastAPI app (Port 8000)
│   │   ├── chat_agent.py       # Gemini 3.6 Flash Agent & Prompt Engineering
│   │   └── tools/              # Custom AI tools (food, culture, videos, booking)
│   ├── agents/                 # Specialized domain agents (food, culture, travel)
│   └── rag/                    # Vector embeddings & search helpers
├── backend/                    # Core Backend Services
│   ├── api-gateway/            # Express.js API Gateway (Port 5000)
│   │   └── server.js           # API Routing & mock data generators
│   └── database/               # City data & schema configurations
├── frontend/                   # Frontend Applications
│   └── web/                    # React 19 + Vite Web Application
│       ├── src/
│       │   ├── components/     # UI Components (Navbar, AIChat)
│       │   ├── pages/          # Application Views (Food, Culture, Home, Booking...)
│       │   └── services/       # Axios API Client integration
│       └── package.json
└── infrastructure/             # Deployment configurations (Docker & Kubernetes)
```

### 💻 Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite, React Router DOM 7, Axios, CSS3 Glassmorphism UI |
| **API Gateway** | Node.js, Express.js 5, CORS, Axios |
| **AI Backend** | Python 3.10+, FastAPI, Uvicorn, Google Generative AI SDK, Pydantic, Python-Dotenv |
| **LLM Engine** | Google Gemini 3.6 Flash |
| **DevOps / Containers** | Docker, Docker Compose, Kubernetes manifests |

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **Python**: v3.10 or higher
- **npm**: v9.0.0 or higher

---

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/akash8190/Nexperio.ai.git
cd Nexperio.ai
```

---

### 2️⃣ Environment Setup

Create or verify the `.env` file inside `ai/mcp-server/.env`:

```env
# Google Gemini & Maps API Keys
GOOGLE_MAPS_API_KEY=YOUR_GOOGLE_MAPS_API_KEY
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

> 💡 *Get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/).*

---

### 3️⃣ Start the Services

#### Option A: Running Locally (Recommended for Development)

Open **3 separate terminal windows**:

##### Terminal 1: Python AI Server (Port 8000)
```bash
cd ai/mcp-server
python -m pip install fastapi pydantic uvicorn python-dotenv google-generativeai requests
python http_server.py
```

##### Terminal 2: Node.js API Gateway (Port 5000)
```bash
cd backend/api-gateway
npm install
npm start
```

##### Terminal 3: React Web Frontend (Port 5173)
```bash
cd frontend/web
npm install
npm run dev
```

Open your browser and navigate to **`http://localhost:5173`** 🎉

---

#### Option B: Docker Compose

```bash
cd infrastructure/docker
docker-compose up --build
```

---

## 🌐 API Reference Highlights

### API Gateway (`http://localhost:5000`)

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/food/:city` | `GET` | Fetch food recommendations and top eateries for a city |
| `/culture/:city` | `GET` | Fetch culture, heritage highlights, and local history |
| `/street-food/:city` | `GET` | Fetch street food markets and iconic stalls |
| `/videos/:city` | `GET` | Fetch curated travel videos |
| `/reels/:city` | `GET` | Fetch short travel reels |
| `/chat` | `POST` | Process AI Travel Genie chat query |
| `/flights/search` | `GET` | Search mock flight schedules |
| `/hotels/search` | `GET` | Search mock hotels |
| `/bookings/create` | `POST` | Create booking & issue e-voucher reference |

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!  
Feel free to check out the [Issues page](https://github.com/akash8190/Nexperio.ai/issues).

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git checkout main && git push origin main`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the **ISC License**.

---

<p align="center">Made with ❤️ for exploring the Soul of Bharat</p>
