// src/state/DataContext.js
import React, { createContext, useContext, useState, useCallback } from 'react';

const DataContext = createContext();
export const useData = () => useContext(DataContext);

export function DataProvider({ children }) {
  const [items, setItems] = useState([]);
  const [pageInfo, setPageInfo] = useState({ page: 1, totalPages: 1, total: 0 });
  const [query, setQuery] = useState('');

  const fetchItems = useCallback(async (page = 1, limit = 10, q = '') => {
    const params = new URLSearchParams({ page, limit, q });
    const res = await fetch(`http://localhost:3001/api/items?${params.toString()}`);
    const json = await res.json();
    setItems(json.items);
    setPageInfo({ page: json.page, totalPages: json.totalPages, total: json.total });
    setQuery(q);
  }, []);

  return (
    <DataContext.Provider value={{ items, pageInfo, query, fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}
