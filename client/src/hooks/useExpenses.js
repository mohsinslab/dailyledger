import { useState, useEffect, useCallback } from "react";
import * as api from "../utils/api";

export function useExpenses(filters = {}) {
  const [expenses,   setExpenses]   = useState([]);
  const [categories, setCategories] = useState([]);
  const [summary,    setSummary]    = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [exp, cats, sum] = await Promise.all([
        api.getExpenses(filters),
        api.getCategories(),
        api.getSummary(filters.month ? { month: filters.month } : {}),
      ]);
      setExpenses(exp);
      setCategories(cats);
      setSummary(sum);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [JSON.stringify(filters)]); // eslint-disable-line

  useEffect(() => { load(); }, [load]);

  const addExpense = async (data) => {
    const row = await api.addExpense(data);
    await load();
    return row;
  };

  const editExpense = async (id, data) => {
    const row = await api.editExpense(id, data);
    await load();
    return row;
  };

  const removeExpense = async (id) => {
    await api.deleteExpense(id);
    await load();
  };

  const addCategory = async (data) => {
    const cat = await api.addCategory(data);
    await load();
    return cat;
  };

  const removeCategory = async (id) => {
    await api.deleteCategory(id);
    await load();
  };

  return {
    expenses, categories, summary,
    loading, error,
    addExpense, editExpense, removeExpense,
    addCategory, removeCategory,
    refresh: load,
  };
}
