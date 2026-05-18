import React, { useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import "./Dashboard.css";

const fmt = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const MONTHS = [
  "Jan","Feb","Mar","Apr","May","Jun",
  "Jul","Aug","Sep","Oct","Nov","Dec",
];

function monthLabel(m) {
  if (!m) return "";
  const [y, mo] = m.split("-");
  return `${MONTHS[parseInt(mo, 10) - 1]} ${y}`;
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="tooltip-label">{payload[0].name}</p>
      <p className="tooltip-value">{fmt(payload[0].value)}</p>
    </div>
  );
};

export default function Dashboard({ summary, categories, onAddExpense, setPage }) {
  const [chartView, setChartView] = useState("pie");

  if (!summary) {
    return <div className="dash-loading">Loading…</div>;
  }

  const catMap = Object.fromEntries((categories || []).map((c) => [c.name, c.color]));

  const pieData = (summary.byCategory || []).map((r) => ({
    name: r.category,
    value: r.total,
    color: catMap[r.category] || "#9fe870",
  }));

  const topCat = summary.byCategory?.[0];
  const count  = (summary.byCategory || []).reduce((a, b) => a + b.count, 0);

  return (
    <div className="dash animate-fade-up">
      {/* Hero band */}
      <section className="dash-hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-left">
              <p className="hero-eyebrow">{monthLabel(summary.month)}</p>
              <h1 className="hero-total">{fmt(summary.grandTotal)}</h1>
              <p className="hero-sub">Total spent this month · {count} transaction{count !== 1 ? "s" : ""}</p>
              <button className="btn-primary hero-cta" onClick={onAddExpense}>
                + Add expense
              </button>
            </div>

            {/* Quick stat cards */}
            <div className="hero-stats">
              {topCat && (
                <div className="stat-card card">
                  <p className="stat-label">Biggest category</p>
                  <p className="stat-name">{topCat.category}</p>
                  <p className="stat-value">{fmt(topCat.total)}</p>
                  <span className="badge-positive">{topCat.count} items</span>
                </div>
              )}
              <div className="stat-card card-dark">
                <p className="stat-label-dark">Average / transaction</p>
                <p className="stat-value-dark">
                  {count ? fmt(summary.grandTotal / count) : "₹0.00"}
                </p>
                <p className="stat-hint">across {(summary.byCategory || []).length} categories</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chart + breakdown */}
      <section className="dash-chart-section">
        <div className="container">
          <div className="chart-grid">

            {/* Pie chart */}
            <div className="card chart-card">
              <div className="chart-card-header">
                <h3 className="chart-title">Spending breakdown</h3>
              </div>
              {pieData.length === 0 ? (
                <div className="chart-empty">No data yet for this month.</div>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={65}
                      outerRadius={100}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      formatter={(v) => (
                        <span style={{ fontSize: 13, color: "var(--body)", fontWeight: 600 }}>{v}</span>
                      )}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Category breakdown list */}
            <div className="card breakdown-card">
              <h3 className="chart-title" style={{ marginBottom: "var(--sp-lg)" }}>By category</h3>
              {summary.byCategory?.length === 0 && (
                <p style={{ color: "var(--mute)", fontSize: 14 }}>No expenses recorded.</p>
              )}
              <ul className="breakdown-list">
                {(summary.byCategory || []).map((row) => {
                  const pct = summary.grandTotal > 0
                    ? ((row.total / summary.grandTotal) * 100).toFixed(0)
                    : 0;
                  const color = catMap[row.category] || "#9fe870";
                  return (
                    <li key={row.category} className="breakdown-row">
                      <div className="breakdown-bar" style={{ "--pct": `${pct}%`, "--color": color }} />
                      <div className="breakdown-info">
                        <span className="breakdown-name">{row.category}</span>
                        <span className="breakdown-pct">{pct}%</span>
                      </div>
                      <div className="breakdown-amount">
                        <span className="breakdown-total">{fmt(row.total)}</span>
                        <span className="breakdown-count">{row.count} item{row.count !== 1 ? "s" : ""}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <button className="btn-secondary view-all-btn" onClick={() => setPage("Expenses")}>
                View all expenses →
              </button>
            </div>

          </div>
        </div>
      </section>
    </div>
  );
}
