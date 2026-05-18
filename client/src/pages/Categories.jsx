import React, { useState } from "react";
import "./Categories.css";

const PALETTE = [
  "#9fe870","#38c8ff","#ffc091","#ffd11a",
  "#2ead4b","#e8ebe6","#c5edab","#868685",
  "#cdffad","#054d28","#163300","#a72027",
];

export default function Categories({ categories, expenses, onAdd, onDelete }) {
  const [form, setForm] = useState({ name: "", color: PALETTE[0] });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const expCountMap = {};
  (expenses || []).forEach((e) => {
    expCountMap[e.category] = (expCountMap[e.category] || 0) + 1;
  });

  const handleAdd = async () => {
    if (!form.name.trim()) { setError("Category name is required."); return; }
    setSaving(true); setError("");
    try {
      await onAdd(form);
      setForm({ name: "", color: PALETTE[0] });
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (deleteId) { await onDelete(deleteId); setDeleteId(null); }
  };

  const deleteCat = categories.find((c) => c.id === deleteId);

  return (
    <div className="cats-page animate-fade-up">
      <div className="container">
        <div className="cats-header">
          <h1 className="cats-title">Categories</h1>
          <p className="cats-sub">{categories.length} categories</p>
        </div>

        <div className="cats-grid">
          {/* Add form */}
          <div className="card add-form">
            <h3 className="form-title">New category</h3>
            {error && <div className="form-error">{error}</div>}

            <div className="field-group" style={{ marginBottom: "var(--sp-lg)" }}>
              <label className="field-label">Name</label>
              <input
                type="text"
                className="text-input"
                placeholder="e.g. Groceries"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                onKeyDown={(e) => e.key === "Enter" && handleAdd()}
              />
            </div>

            <div className="field-group" style={{ marginBottom: "var(--sp-xl)" }}>
              <label className="field-label">Color</label>
              <div className="color-grid">
                {PALETTE.map((c) => (
                  <button
                    key={c}
                    className={`color-swatch ${form.color === c ? "selected" : ""}`}
                    style={{ background: c }}
                    onClick={() => setForm((f) => ({ ...f, color: c }))}
                    title={c}
                  />
                ))}
              </div>
            </div>

            <button className="btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={handleAdd} disabled={saving}>
              {saving ? "Adding…" : "+ Add category"}
            </button>
          </div>

          {/* Category list */}
          <div className="cats-list">
            {categories.length === 0 && (
              <div className="cats-empty card">No categories yet.</div>
            )}
            {categories.map((cat, i) => {
              const count = expCountMap[cat.name] || 0;
              return (
                <div
                  key={cat.id}
                  className="cat-row card animate-fade-up"
                  style={{ animationDelay: `${i * 0.04}s` }}
                >
                  <div className="cat-color-dot" style={{ background: cat.color }} />
                  <div className="cat-info">
                    <span className="cat-name">{cat.name}</span>
                    <span className="cat-count">{count} expense{count !== 1 ? "s" : ""}</span>
                  </div>
                  <button
                    className="btn-icon danger"
                    onClick={() => setDeleteId(cat.id)}
                    title="Delete category"
                  >🗑</button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Delete confirm */}
      {deleteId && (
        <div className="modal-overlay animate-fade-in" onClick={() => setDeleteId(null)}>
          <div className="confirm-card card animate-fade-up" onClick={(e) => e.stopPropagation()}>
            <h3 className="confirm-title">Delete "{deleteCat?.name}"?</h3>
            <p className="confirm-body">
              All expenses in this category will be reassigned to "Other". This cannot be undone.
            </p>
            <div className="confirm-actions">
              <button className="btn-tertiary" onClick={() => setDeleteId(null)}>Cancel</button>
              <button
                className="btn-primary"
                style={{ background: "var(--negative)", color: "#fff" }}
                onClick={confirmDelete}
              >Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
