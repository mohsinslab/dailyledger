import React from "react";
import "./NavBar.css";

const PAGES = ["Dashboard", "Expenses", "Categories"];

export default function NavBar({ page, setPage }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <div className="navbar-logo" onClick={() => setPage("Dashboard")}>
          <span className="logo-icon">₹</span>
          <span className="logo-text">DailyLedger</span>
        </div>

        <ul className="navbar-links">
          {PAGES.map((p) => (
            <li key={p}>
              <button
                className={`nav-link ${page === p ? "active" : ""}`}
                onClick={() => setPage(p)}
              >
                {p}
              </button>
            </li>
          ))}
        </ul>

        <div className="navbar-mobile-links">
          {PAGES.map((p) => (
            <button
              key={p}
              className={`nav-mobile-btn ${page === p ? "active" : ""}`}
              onClick={() => setPage(p)}
            >
              {p === "Dashboard" ? "📊" : p === "Expenses" ? "💸" : "🏷️"}
              <span>{p}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
