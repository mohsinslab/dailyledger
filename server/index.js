const express = require("express");
const cors    = require("cors");
const path    = require("path");
const fs      = require("fs");

const app  = express();
const PORT = process.env.PORT || 4000;

// ── Pure-JS JSON database (no native compilation needed) ──────────────────────
const DB_PATH = path.join(__dirname, "ledger.json");

function readDB() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  } catch {
    return { expenses: [], categories: [], _nextExpId: 1, _nextCatId: 1 };
  }
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// Seed default categories on first run
const _init = readDB();
if (_init.categories.length === 0) {
  _init.categories = [
    { id: 1, name: "Food & Dining",  color: "#9fe870" },
    { id: 2, name: "Transport",      color: "#38c8ff" },
    { id: 3, name: "Shopping",       color: "#ffc091" },
    { id: 4, name: "Entertainment",  color: "#ffd11a" },
    { id: 5, name: "Health",         color: "#2ead4b" },
    { id: 6, name: "Utilities",      color: "#e8ebe6" },
    { id: 7, name: "Housing",        color: "#c5edab" },
    { id: 8, name: "Other",          color: "#868685" },
  ];
  _init._nextCatId = 9;
  writeDB(_init);
}

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());

// ── Expenses Routes ───────────────────────────────────────────────────────────

// GET /api/expenses
app.get("/api/expenses", (req, res) => {
  const { category, dateFrom, dateTo, search } = req.query;
  const db = readDB();

  let rows = db.expenses;
  if (category && category !== "all") rows = rows.filter((r) => r.category === category);
  if (dateFrom) rows = rows.filter((r) => r.date >= dateFrom);
  if (dateTo)   rows = rows.filter((r) => r.date <= dateTo);
  if (search) {
    const q = search.toLowerCase();
    rows = rows.filter(
      (r) => (r.note || "").toLowerCase().includes(q) || r.category.toLowerCase().includes(q)
    );
  }
  rows = [...rows].sort((a, b) =>
    b.date === a.date ? b.id - a.id : b.date > a.date ? 1 : -1
  );
  res.json(rows);
});

// GET /api/expenses/summary
app.get("/api/expenses/summary", (req, res) => {
  const db    = readDB();
  const month = req.query.month || new Date().toISOString().slice(0, 7);
  const rows  = db.expenses.filter((r) => r.date.startsWith(month));

  const byMap = {};
  rows.forEach((r) => {
    if (!byMap[r.category]) byMap[r.category] = { total: 0, count: 0 };
    byMap[r.category].total += r.amount;
    byMap[r.category].count += 1;
  });

  const byCategory = Object.entries(byMap)
    .map(([category, v]) => ({ category, total: v.total, count: v.count }))
    .sort((a, b) => b.total - a.total);

  res.json({ byCategory, grandTotal: rows.reduce((s, r) => s + r.amount, 0), month });
});

// POST /api/expenses
app.post("/api/expenses", (req, res) => {
  const { date, category, amount, note } = req.body;
  if (!date || !category || amount === undefined)
    return res.status(400).json({ error: "date, category, and amount are required" });
  const parsed = parseFloat(amount);
  if (isNaN(parsed) || parsed < 0)
    return res.status(400).json({ error: "amount must be a non-negative number" });

  const db  = readDB();
  const row = { id: db._nextExpId++, date, category, amount: parsed, note: note || "", created_at: new Date().toISOString() };
  db.expenses.push(row);
  writeDB(db);
  res.status(201).json(row);
});

// PUT /api/expenses/:id
app.put("/api/expenses/:id", (req, res) => {
  const db  = readDB();
  const id  = parseInt(req.params.id, 10);
  const idx = db.expenses.findIndex((r) => r.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  const { date, category, amount, note } = req.body;
  const parsed = parseFloat(amount);
  if (isNaN(parsed) || parsed < 0)
    return res.status(400).json({ error: "amount must be a non-negative number" });

  db.expenses[idx] = { ...db.expenses[idx], date, category, amount: parsed, note: note || "" };
  writeDB(db);
  res.json(db.expenses[idx]);
});

// DELETE /api/expenses/:id
app.delete("/api/expenses/:id", (req, res) => {
  const db  = readDB();
  const id  = parseInt(req.params.id, 10);
  const idx = db.expenses.findIndex((r) => r.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });
  db.expenses.splice(idx, 1);
  writeDB(db);
  res.json({ deleted: true });
});

// ── Categories Routes ─────────────────────────────────────────────────────────

app.get("/api/categories", (req, res) => {
  const db = readDB();
  res.json([...db.categories].sort((a, b) => a.name.localeCompare(b.name)));
});

app.post("/api/categories", (req, res) => {
  const { name, color } = req.body;
  if (!name) return res.status(400).json({ error: "name is required" });
  const db = readDB();
  if (db.categories.find((c) => c.name.toLowerCase() === name.trim().toLowerCase()))
    return res.status(409).json({ error: "Category already exists" });

  const cat = { id: db._nextCatId++, name: name.trim(), color: color || "#9fe870" };
  db.categories.push(cat);
  writeDB(db);
  res.status(201).json(cat);
});

app.delete("/api/categories/:id", (req, res) => {
  const db  = readDB();
  const id  = parseInt(req.params.id, 10);
  const idx = db.categories.findIndex((c) => c.id === id);
  if (idx === -1) return res.status(404).json({ error: "Not found" });

  const name = db.categories[idx].name;
  db.expenses.forEach((e) => { if (e.category === name) e.category = "Other"; });
  db.categories.splice(idx, 1);
  writeDB(db);
  res.json({ deleted: true });
});

// ── Start ─────────────────────────────────────────────────────────────────────
app.listen(PORT, () => console.log(`DailyLedger API running on http://localhost:${PORT}`));
