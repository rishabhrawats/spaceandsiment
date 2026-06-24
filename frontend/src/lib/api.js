import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API_BASE = `${BACKEND_URL}/api`;

export const api = axios.create({
  baseURL: API_BASE,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = window.localStorage.getItem("space-siment-admin-token");
  if (token && config.url?.includes("/admin") && !config.url?.includes("/admin/login")) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const formatINR = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value || 0);

export const getPrimaryImage = (item) => item?.images?.[0] || item?.image || "https://images.pexels.com/photos/7307390/pexels-photo-7307390.jpeg";