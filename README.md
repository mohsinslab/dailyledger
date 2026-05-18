
# DailyLedger 💸

> Track every rupee, effortlessly. — A full-stack expense logger built with React, Express, and SQLite.

Inspired by Wise's design language: heavy weight 900 display type, lime-green CTAs, sage canvas, white cards.

---

## Tech Stack

| Layer    | Tech                              |
|----------|-----------------------------------|
| Frontend | React 18, Recharts, CSS Variables |
| Backend  | Express 4 (pure Node.js)          |
| Database | JSON file (`server/ledger.json`)  |
| Dev      | concurrently, nodemon             |

---

## Quick Start (3 steps)

### Prerequisites
- Node.js 18+ installed

### 1. Install all dependencies
```bash
npm run install:all
```

### 2. Start development servers
```bash
npm run dev
```

This starts:
- **API server** → http://localhost:4000
- **React client** → http://localhost:3000

### 3. Open the app
Navigate to **http://localhost:3000** in your browser.

---

## Project Structure

```
dailyledger/
├── package.json          ← Root scripts (dev, install:all)
├── server/
│   ├── index.js          ← Express API + SQLite
│   ├── package.json
│   └── ledger.db         ← Auto-created on first run
└── client/
    ├── public/
    │   └── index.html
    ├── package.json
    └── src/
        ├── App.js
        ├── index.css       ← Design system tokens + utilities
        ├── components/
        │   ├── NavBar.jsx
        │   ├── ExpenseModal.jsx
        │   └── Toast.jsx
        ├── hooks/
        │   └── useExpenses.js
        ├── pages/
        │   ├── Dashboard.jsx   ← Summary + pie chart
        │   ├── Expenses.jsx    ← Table with filters/edit/delete
        │   └── Categories.jsx  ← Category management
        └── utils/
            └── api.js          ← Fetch helpers
```

---

## API Reference

### Expenses
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/expenses` | List expenses (supports `?category=&dateFrom=&dateTo=&search=`) |
| GET    | `/api/expenses/summary` | Monthly totals by category (`?month=YYYY-MM`) |
| POST   | `/api/expenses` | Add expense `{ date, category, amount, note }` |
| PUT    | `/api/expenses/:id` | Edit expense |
| DELETE | `/api/expenses/:id` | Delete expense |

### Categories
| Method | Path | Description |
|--------|------|-------------|
| GET    | `/api/categories` | List all categories |
| POST   | `/api/categories` | Add category `{ name, color }` |
| DELETE | `/api/categories/:id` | Delete (reassigns expenses to "Other") |

---

## Production Build

```bash
# Build the React app
npm run build

# Serve with Express (add static serving to server/index.js)
cd server && npm start
```

---

## Design System

Follows `DESIGN.md` — Wise-inspired:
- **Colors**: Lime green `#9fe870` as sole CTA accent, sage canvas `#e8ebe6`, near-black ink `#0e0f0c`
- **Typography**: Manrope weight 900 for hero display, Inter for body
- **Radii**: 24px (`--r-xl`) for all buttons and cards — non-negotiable
- **Elevation**: Surface contrast (sage canvas → white cards) — no drop shadows
=======
# dailyledger
>>>>>>> 02628523490e12ae0a400cc468404947ce619d88
