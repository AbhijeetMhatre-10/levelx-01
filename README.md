# ZapCart — 8-Minute Quick-Commerce with AI Recipe Rover

A minimal, modern quick-commerce grocery storefront inspired by Blinkit, featuring an integrated **AI Recipe Rover** powered by Google Gemini (with a built-in smart mock fallback) and automatic MongoDB-to-in-memory fallback so it runs out of the box.

## Project Structure

```text
.
├── backend/                  # Express + TypeScript API, Mongoose models, Recipe Rover AI
│   ├── .env.example
│   └── src/
│       ├── config/           # env & MongoDB connection (auto in-memory fallback)
│       ├── data/             # 36 seeded products across 6 categories + pairing graph
│       ├── models/           # Product & Order Mongoose schemas
│       ├── routes/           # /products, /categories, /orders, /ai
│       ├── services/         # unified store, ingredient matcher, Gemini/mock Recipe Rover
│       ├── seed.ts           # Standalone CLI seed script
│       └── server.ts         # Express entrypoint
└── frontend/                 # React + Vite + TypeScript + Tailwind + Framer Motion + Zustand
    ├── .env.example
    ├── public/products/      # 36 crisp bespoke SVG product illustrations (zero broken images)
    └── src/
        ├── components/       # Header, HeroBanner, CategoryRail, ProductCard, AddStepper,
        │                     # ProductQuickView, PairedStrip, CartDrawer, OrderTrackerModal,
        │                     # FloatingCartPill, RecipeRoverModal, Skeletons, Toast
        ├── lib/              # Typed API client & INR bill calculator
        ├── store/            # Persistent Zustand cart & UI store
        └── types/
```

## Quick Start (Runs Out of the Box!)

Both `MONGO_URI` and `GEMINI_API_KEY` are **optional**. Without them, ZapCart runs immediately with:
- **In-memory seeded store** (36 products across 6 categories)
- **Smart mock Recipe Rover** (natural-language matching + photo scan simulation)

### 1. Start the Backend (`localhost:3000`)

```bash
cd backend
cp .env.example .env      # optional — edit to add MONGO_URI / GEMINI_API_KEY
npm install
npm run dev
```

To seed a live MongoDB database (when `MONGO_URI` is set in `backend/.env`):

```bash
npm run seed
```

> **macOS note:** Port `3000` avoids macOS AirPlay Receiver (which occupies port `5000`).

### 2. Start the Frontend (`localhost:5173`)

In a second terminal:

```bash
cd frontend
cp .env.example .env      # optional — defaults to Vite proxy / http://localhost:3000
npm install
npm run dev
```

Open **http://localhost:5173**.

## Environment Variables

### `backend/.env`
| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Express server port |
| `CORS_ORIGIN` | `http://localhost:5173,http://localhost:3000` | Allowed frontend origins |
| `MONGO_URI` | *(empty)* | MongoDB URI; if empty/unreachable, falls back to in-memory seed |
| `GEMINI_API_KEY` | *(empty)* | Google Gemini key for live Recipe Rover & Vision |
| `GEMINI_MODEL` | `gemini-2.5-flash` | Gemini model name |

### `frontend/.env`
| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3000` | Backend API base URL (optional in dev thanks to Vite proxy) |

## API Endpoints

- `GET /api/health` — Server status, active DB mode (`mongodb` | `in-memory`), AI mode (`gemini` | `smart-mock`)
- `GET /api/products?category=&search=&limit=&tag=` — Filter/search products
- `GET /api/products/recommendations?cartIds=id1,id2&limit=6` — Cross-sell "Frequently Paired" suggestions
- `GET /api/products/:id` — Single product detail
- `GET /api/categories` — All 6 categories with product counts
- `POST /api/orders` — Places a mock order (`{ items, promoCode?, address? }`), returns order ID + ETA
- `GET /api/orders/:orderId` — Fetch order details
- `POST /api/ai/recipe-rover` — `{ query, servings?, imageBase64? }` → structured recipe JSON (`title`, `prepTime`, `servings`, `macros`, `steps`, `requiredIngredients`) + matched in-stock store products

## Features Highlights

- **Spring-animated `ADD` → `- [count] +` stepper** and persistent Zustand cart
- **Slide-over Cart Drawer** with free-delivery progress (`₹199+`), promo codes (**`ZAP50`** for ₹50 off orders ₹149+, **`WELCOME30`** for ₹30 off orders ₹99+), bill breakdown, and live **Order Tracker** (`Order Confirmed → Packing → Out for Delivery`)
- **AI Recipe Rover:**
  - Natural language dish/craving search + quick suggestion chips
  - **Voice input** via Web Speech API (Chrome/Edge)
  - **Photo upload** for dish/fridge ingredient recognition (Gemini Vision or smart mock)
  - Checkbox matching against live inventory + **1-click "Add All Ingredients to Cart"**
- **Personalized "Frequently Paired"** strip on both the storefront and inside the cart drawer
- **Product Quick-View modal** showing brand, unit, savings, stock count, origin, shelf life, and tags
