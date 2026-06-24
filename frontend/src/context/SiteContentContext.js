import React, { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/api";

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshContent = async () => {
    setLoading(true);
    try {
      const response = await api.get("/site-content");
      setContent(response.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { refreshContent(); }, []);

  return <SiteContentContext.Provider value={{ content, loading, refreshContent, setContent }}>{children}</SiteContentContext.Provider>;
}

export const useSiteContent = () => useContext(SiteContentContext);