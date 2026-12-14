import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

// 1. Attach JWT to every request if present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("swiftex_admin_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 2. Normalize errors + auto-logout on 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (
      err.response?.status === 401 &&
      localStorage.getItem("swiftex_admin_token")
    ) {
      localStorage.removeItem("swiftex_admin_token");
      localStorage.removeItem("swiftex_admin_user");
      if (
        window.location.pathname.startsWith("/admin") &&
        !window.location.pathname.startsWith("/admin/login")
      ) {
        window.location.href = "/admin/login";
      }
    }
    err.userMessage =
      err.response?.data?.message || err.message || "Network error";
    return Promise.reject(err);
  },
);

// ================= CONSIGNMENTS =================

export async function fetchConsignments({ status = "All", search = "" } = {}) {
  const params = {};
  if (status && status !== "All") params.status = status;
  if (search && search.trim()) params.search = search.trim();

  const { data } = await api.get("/consignments", { params });
  return data;
}

export async function trackConsignmentById(trackingId) {
  const cleaned = trackingId.trim().toUpperCase();
  const { data } = await api.get(
    `/consignments/track/${encodeURIComponent(cleaned)}`,
  );
  return data;
}

export async function createConsignmentRequest(payload) {
  const { data } = await api.post("/consignments", payload);
  return data;
}

export async function updateConsignmentStatusRequest(trackingId, payload) {
  const cleaned = trackingId.trim().toUpperCase();
  const { data } = await api.patch(
    `/consignments/${encodeURIComponent(cleaned)}/status`,
    payload,
  );
  return data;
}

export async function deleteConsignmentRequest(trackingId) {
  const cleaned = trackingId.trim().toUpperCase();
  const { data } = await api.delete(
    `/consignments/${encodeURIComponent(cleaned)}`,
  );
  return data;
}

// ================= PRICING =================

export async function fetchPricingConfigRequest() {
  const { data } = await api.get("/pricing");
  return data;
}

export async function updatePricingConfigRequest(payload) {
  const { data } = await api.put("/pricing", payload);
  return data;
}

// ================= AUTH =================

export async function loginAdminRequest({ username, password }) {
  const { data } = await api.post("/auth/login", { username, password });
  return data;
}

export async function getAdminSessionRequest() {
  const { data } = await api.get("/auth/me");
  return data;
}

export { api };
