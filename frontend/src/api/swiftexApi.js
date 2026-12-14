import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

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

export async function fetchPricingConfigRequest() {
  const { data } = await api.get("/pricing");
  return data;
}

export async function updatePricingConfigRequest(payload) {
  const { data } = await api.put("/pricing", payload);
  return data;
}

//delete

export async function deleteConsignmentRequest(trackingId) {
  const cleaned = trackingId.trim().toUpperCase();
  const { data } = await api.delete(
    `/consignments/${encodeURIComponent(cleaned)}`,
  );
  return data;
}
