import React, { useState, useCallback } from "react";
import "./index.css";

import NavBar       from "./components/NavBar";
import ExpenseModal from "./components/ExpenseModal";
import Toast        from "./components/Toast";

import Dashboard    from "./pages/Dashboard";
import Expenses     from "./pages/Expenses";
import Categories   from "./pages/Categories";

import { useExpenses } from "./hooks/useExpenses";

export default function App() {
  const [page, setPage]       = useState("Dashboard");
  const [modal, setModal]     = useState({ open: false, initial: null });
  const [toast, setToast]     = useState(null);
  const [filters, setFilters] = useState({
    category: "all", search: "", dateFrom: "", dateTo: "",
  });

  // Build API filter params
  const apiFilters = {};
  if (filters.category && filters.category !== "all") apiFilters.category = filters.category;
  if (filters.search)   apiFilters.search   = filters.search;
  if (filters.dateFrom) apiFilters.dateFrom = filters.dateFrom;
  if (filters.dateTo)   apiFilters.dateTo   = filters.dateTo;

  const {
    expenses, categories, summary,
    loading, error,
    addExpense, editExpense, removeExpense,
    addCategory, removeCategory,
  } = useExpenses(apiFilters);

  const showToast = (message, type = "success") => setToast({ message, type });

  const openAdd  = () => setModal({ open: true, initial: null });
  const openEdit = (exp) => setModal({ open: true, initial: exp });
  const closeModal = () => setModal({ open: false, initial: null });

  const handleSave = async (data) => {
    if (modal.initial) {
      await editExpense(modal.initial.id, data);
      showToast("Expense updated ✓");
    } else {
      await addExpense(data);
      showToast("Expense added ✓");
    }
  };

  const handleDelete = async (id) => {
    await removeExpense(id);
    showToast("Expense deleted", "info");
  };

  const handleAddCategory = async (data) => {
    await addCategory(data);
    showToast("Category added ✓");
  };

  const handleDeleteCategory = async (id) => {
    await removeCategory(id);
    showToast("Category deleted", "info");
  };

  return (
    <div className="app">
      <NavBar page={page} setPage={setPage} />

      {error && (
        <div style={{
          background: "#ffe5e5", color: "var(--negative)",
          padding: "12px 24px", fontSize: 14, fontWeight: 600,
          textAlign: "center",
        }}>
          ⚠ API error: {error}. Make sure the server is running on port 4000.
        </div>
      )}

      {page === "Dashboard" && (
        <Dashboard
          summary={summary}
          categories={categories}
          onAddExpense={openAdd}
          setPage={setPage}
        />
      )}

      {page === "Expenses" && (
        <Expenses
          expenses={expenses}
          categories={categories}
          loading={loading}
          onAdd={openAdd}
          onEdit={openEdit}
          onDelete={handleDelete}
          filters={filters}
          setFilters={setFilters}
        />
      )}

      {page === "Categories" && (
        <Categories
          categories={categories}
          expenses={expenses}
          onAdd={handleAddCategory}
          onDelete={handleDeleteCategory}
        />
      )}

      <ExpenseModal
        open={modal.open}
        onClose={closeModal}
        onSave={handleSave}
        categories={categories}
        initial={modal.initial}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onDone={() => setToast(null)}
        />
      )}
    </div>
  );
}
