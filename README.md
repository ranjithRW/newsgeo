# 🌍 GeoNews Density Map

An interactive world map that displays countries with color-coded density and shows latest news on hover or click. Built with React, Leaflet, and Node.js.

![GeoNews Density Map](https://img.shields.io/badge/React-18-61dafb?logo=react)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet)
![Node](https://img.shields.io/badge/Node-18+-339933?logo=node.js)

## ✨ Features

- **Interactive World Map** – GeoJSON-based country boundaries with Leaflet
- **Density Coloring** – Red (high), Yellow (medium), Green (low) per country
- **Real-time News** – Fetch top 5 headlines on hover/click via NewsAPI
- **Glassmorphism UI** – Modern design with smooth animations
- **Dark/Light Mode** – Toggle theme
- **Country Search** – Search and zoom to any country
- **Pin News Panel** – Click to pin the news popup
- **Caching** – Backend caches news for 10 minutes; frontend caches per session
- **Debounced Hover** – Reduces API calls on rapid hover
- **Responsive** – Works on mobile and desktop

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18, Vite, Tailwind CSS, Leaflet, Zustand, Axios |
| Backend | Node.js, Express |
| Map Tiles | OpenStreetMap (light), CartoDB Dark (dark mode) |
| News API | NewsAPI.org |

## 📁 Project Structure

```
PRO1/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── MapView.jsx      # Main map with Leaflet
│   │   │   ├── CountryLayer.jsx # GeoJSON layer with density colors
│   │   │   ├── NewsPopup.jsx    # News popup panel
│   │   │   └── SearchBar.jsx    # Country search
│   │   ├── services/
│   │   │   └── api.js           # Axios API client
│   │   ├── store/
│   │   │   └── useStore.js      # Zustand state
│   │   ├── data/
│   │   │   └── countries.js     # Country list for search
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── backend/
│   ├── routes/
│   │   └── news.js              # GET /api/news/:countryCode
│   ├── services/
│   │   └── newsService.js       # News fetching + caching
│   ├── server.js
│   └── package.json
├── .env.example
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites

- Node.js 18+
- npm or yarn

### 1. Clone & Install

```bash
cd PRO1

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Environment Variables

Copy the example env file in the backend folder and add your News API key:

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:

```
NEWS_API_KEY=your_newsapi_key_here
PORT=3001
FRONTEND_URL=http://localhost:5173
```

**Get a News API key:** [https://newsapi.org/register](https://newsapi.org/register) (free tier: 100 requests/day)

> **Note:** Without `NEWS_API_KEY`, the app uses mock news data for development.

### 3. Run the Application

**Terminal 1 – Backend:**

```bash
cd backend
npm run dev
```

**Terminal 2 – Frontend:**

```bash
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/news/:countryCode` | Top 5 headlines for country (ISO 3166-1 alpha-2, e.g. `us`, `gb`) |

## 🎨 Density Logic

Density is assigned per country using a deterministic hash of the country code (mock data). Colors:

- **Red** – High density  
- **Yellow** – Medium density  
- **Green** – Low density  

## 🧪 Testing

- **API:** `curl http://localhost:3001/api/news/us`
- **Health:** `curl http://localhost:3001/api/health`
- News is cached for 10 minutes; repeated requests return cached data.
- Hover is debounced (300ms) to avoid excessive API calls.

## 🚀 Deployment

### Frontend (Vercel)

1. Connect your repo to Vercel
2. Set root directory to `frontend`
3. Build command: `npm run build`
4. Output directory: `dist`
5. Add env: `VITE_API_URL=https://your-backend-url.com/api`

### Backend (Render / Railway)

1. Set root directory to `backend`
2. Start command: `npm start`
3. Add env: `NEWS_API_KEY`, `PORT`, `FRONTEND_URL` (your Vercel URL)
4. Enable CORS for your frontend URL

## 📄 License

MIT
