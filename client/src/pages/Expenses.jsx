import React, { useState } from "react";
import "./Expenses.css";

const fmt = (n) =>
  "₹" + Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function Expenses({
  expenses, categories, loading,
  onAdd, onEdit, onDelete,
  filters, setFilters,
}) {
  const [deleteId, setDeleteId] = useState(null);

  const catMap = Object.fromEntries((categories || []).map((c) => [c.name, c.color]));

  const confirmDelete = async () => {
    if (deleteId) {
      await onDelete(deleteId);
      setDeleteId(null);
    }
  };

  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);

  return (
    <div className="expenses-page animate-fade-up">
      <div className="container">

        {/* Page header */}
        <div className="exp-header">
          <div>
            <h1 className="exp-title">Expenses</h1>
            <p className="exp-sub">
              {expenses.length} transaction{expenses.length !== 1 ? "s" : ""} · {fmt(total)} total
            </p>
          </div>
          <button className="btn-primary" onClick={onAdd}>+ Add expense</button>
        </div>

        {/* Filters */}
        <div className="filters card-sage">
          <div className="filter-group">
            <label className="field-label">Search</label>
            <input
              type="text"
              className="text-input"
              placeholder="Search notes or categories…"
              value={filters.search || ""}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
            />
          </div>
          <div className="filter-group">
            <label className="field-label">Category</label>
            <select
              className="text-input"
              value={filters.category || "all"}
              onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
            >
              <option value="all">All categories</option>
              {(categories || []).map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label className="field-label">From</label>
            <input
              type="date"
              className="text-input"
              value={filters.dateFrom || ""}
              onChange={(e) => setFilters((f) => ({ ...f, dateFrom: e.target.value }))}
            />
          </div>
          <div className="filter-group">
            <label className="field-label">To</label>
            <input
              type="date"
              className="text-input"
              value={filters.dateTo || ""}
              onChange={(e) => setFilters((f) => ({ ...f, dateTo: e.target.value }))}
            />
          </div>
          {(filters.search || filters.category !== "all" || filters.dateFrom || filters.dateTo) && (
            <button
              className="btn-tertiary clear-filters"
              onClick={() => setFilters({ category: "all", search: "", dateFrom: "", dateTo: "" })}
            >
              Clear filters
            </button>
          )}
        </div>

        {/* Table */}
        {loading ? (
          <div className="exp-loading">Loading…</div>
        ) : expenses.length === 0 ? (
          <div className="exp-empty card">
            <div className="empty-icon">💸</div>
            <h3>No expenses found</h3>
            <p>Add your first expense to get started.</p>
            <button className="btn-primary" onClick={onAdd}>+ Add expense</button>
          </div>
        ) : (
          <div className="exp-table-wrap card">
            <table className="exp-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Category</th>
                  <th>Note</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp, i) => (
                  <tr key={exp.id} className="exp-row" style={{ animationDelay: `${i * 0.03}s` }}>
                    <td className="exp-date">{exp.date}</td>
                    <td>
                      <span
                        className="cat-pill"
                        style={{
                          background: (catMap[exp.category] || "#9fe870") + "33",
                          color: "var(--ink-deep)",
                          borderColor: (catMap[exp.category] || "#9fe870"),
                        }}
                      >
                        {exp.category}
                      </span>
                    </td>
                    <td className="exp-note">{exp.note || <span className="no-note">—</span>}</td>
                    <td className="exp-amount text-right">{fmt(exp.amount)}</td>
                    <td className="text-right">
                      <div className="action-btns">
                        <button
                          className="btn-icon"
                          onClick={() => onEdit(exp)}
                          title="Edit"
                        >✏️</button>
                        <button
                          className="btn-icon danger"
                          onClick={() => setDeleteId(exp.id)}
                          title="Delete"
                        >🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="exp-total-row">
                  <td colSpan={3}><strong>Total</strong></td>
                  <td className="text-right"><strong>{fmt(total)}</strong></td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="modal-overlay animate-fade-in" onClick={() => setDeleteId(null)}>
          <div className="confirm-card card animate-fade-up" onClick={(e) => e.stopPropagation()}>
            <h3 className="confirm-title">Delete expense?</h3>
            <p className="confirm-body">This action cannot be undone.</p>
            <div className="confirm-actions">
              <button className="btn-tertiary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button
                className="btn-primary"
                style={{ background: "var(--negative)", color: "#fff" }}
                onClick={confirmDelete}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
