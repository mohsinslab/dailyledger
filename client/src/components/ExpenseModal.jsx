import React, { useState, useEffect } from "react";
import "./ExpenseModal.css";

const today = () => new Date().toISOString().slice(0, 10);

export default function ExpenseModal({ open, onClose, onSave, categories, initial }) {
  const [form, setForm] = useState({
    date: today(), category: "", amount: "", note: "",
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm(initial
        ? { date: initial.date, category: initial.category, amount: String(initial.amount), note: initial.note || "" }
        : { date: today(), category: categories[0]?.name || "", amount: "", note: "" }
      );
      setError("");
    }
  }, [open, initial, categories]);

  if (!open) return null;

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = async () => {
    if (!form.date || !form.category || !form.amount) {
      setError("Date, category, and amount are required.");
      return;
    }
    const amt = parseFloat(form.amount);
    if (isNaN(amt) || amt < 0) {
      setError("Amount must be a valid positive number.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({ ...form, amount: amt });
      onClose();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay animate-fade-in" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-card animate-fade-up">
        <div className="modal-header">
          <h2 className="modal-title">{initial ? "Edit expense" : "Add expense"}</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="modal-body">
          {error && <div className="modal-error">{error}</div>}

          <div className="field-group">
            <label className="field-label">Date</label>
            <input type="date" className="text-input" value={form.date} onChange={set("date")} />
          </div>

          <div className="field-group">
            <label className="field-label">Category</label>
            <select className="text-input" value={form.category} onChange={set("category")}>
              {categories.map((c) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="field-group">
            <label className="field-label">Amount (₹)</label>
            <div className="amount-input-wrap">
              <span className="amount-prefix">₹</span>
              <input
                type="number"
                className="text-input amount-input"
                placeholder="0.00"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={set("amount")}
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Note <span className="optional">(optional)</span></label>
            <input
              type="text"
              className="text-input"
              placeholder="What was it for?"
              value={form.note}
              onChange={set("note")}
            />
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn-tertiary" onClick={onClose}>Cancel</button>
          <button className="btn-primary" onClick={handleSave} disabled={saving}>
            {saving ? "Saving…" : initial ? "Save changes" : "Add expense"}
          </button>
        </div>
      </div>
    </div>
  );
}
