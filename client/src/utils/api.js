const BASE = process.env.REACT_APP_API_URL || "http://localhost:4000";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Network error" }));
    throw new Error(err.error || "Request failed");
  }
  return res.json();
}

// Expenses
export const getExpenses  = (params = {}) =>
  request("/api/expenses?" + new URLSearchParams(params).toString());
export const getSummary   = (params = {}) =>
  request("/api/expenses/summary?" + new URLSearchParams(params).toString());
export const addExpense   = (body)  => request("/api/expenses", { method: "POST",   body: JSON.stringify(body) });
export const editExpense  = (id, b) => request(`/api/expenses/${id}`, { method: "PUT", body: JSON.stringify(b) });
export const deleteExpense = (id)   => request(`/api/expenses/${id}`, { method: "DELETE" });

// Categories
export const getCategories    = ()      => request("/api/categories");
export const addCategory      = (body)  => request("/api/categories", { method: "POST",   body: JSON.stringify(body) });
export const deleteCategory   = (id)    => request(`/api/categories/${id}`, { method: "DELETE" });
