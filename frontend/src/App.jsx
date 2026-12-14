import React, { useCallback, useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LandingPage from "./pages/LandingPage";
import TrackingPage from "./pages/TrackingPage";
import ShipPage from "./pages/ShipPage";
import AdminPage from "./pages/AdminPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import ProtectedRoute from "./auth/ProtectedRoute";
import ContactPage from "./pages/ContactPage";
import { initialShipments, defaultPricingConfig } from "./data/mockShipments";
import {
  fetchConsignments,
  fetchPricingConfigRequest,
  createConsignmentRequest,
  updateConsignmentStatusRequest,
  updatePricingConfigRequest,
  deleteConsignmentRequest,
} from "./api/swiftexApi";

function normalizePricingConfig(rawConfig) {
  const fallbackFees = Array.isArray(defaultPricingConfig?.extraFees)
    ? defaultPricingConfig.extraFees
    : [];
  const rawFees = Array.isArray(rawConfig?.extraFees)
    ? rawConfig.extraFees
    : fallbackFees;

  return {
    ...defaultPricingConfig,
    ...(rawConfig || {}),
    serviceBaseUsd: {
      ...defaultPricingConfig.serviceBaseUsd,
      ...(rawConfig?.serviceBaseUsd || {}),
    },
    currencyRates: {
      ...defaultPricingConfig.currencyRates,
      ...(rawConfig?.currencyRates || {}),
    },
    extraFees: rawFees,
  };
}

export default function App() {
  const [shipments, setShipments] = useState(initialShipments);
  const [pricingConfig, setPricingConfig] = useState(() =>
    normalizePricingConfig(defaultPricingConfig),
  );
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [apiNotice, setApiNotice] = useState("");

  const loadInitialData = useCallback(async () => {
    setLoadingInitial(true);
    try {
      const [consignmentData, pricingData] = await Promise.all([
        fetchConsignments(),
        fetchPricingConfigRequest(),
      ]);

      if (Array.isArray(consignmentData)) {
        setShipments(consignmentData);
      }
      if (pricingData && typeof pricingData === "object") {
        setPricingConfig(normalizePricingConfig(pricingData));
      }
      setApiNotice("");
    } catch {
      setApiNotice(
        "Unable to connect to the server. Please try again later. Demo data on display",
      );
    } finally {
      setLoadingInitial(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleAddShipment = async (payload) => {
    try {
      const created = await createConsignmentRequest(payload);
      setShipments((prev) => [created, ...prev]);
      setApiNotice("");
      return created;
    } catch (err) {
      throw new Error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save consignment to backend API.",
        { cause: err },
      );
    }
  };

  const handleUpdateShipment = async (trackingId, payload) => {
    try {
      const updated = await updateConsignmentStatusRequest(trackingId, payload);
      setShipments((prev) =>
        prev.map((item) =>
          item.trackingId === updated.trackingId ? updated : item,
        ),
      );
      setApiNotice("");
      return updated;
    } catch (err) {
      throw new Error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to update consignment status on server.",
        { cause: err },
      );
    }
  };

  const handleDeleteShipment = async (trackingId) => {
    try {
      const cleaned = trackingId.trim().toUpperCase();
      await deleteConsignmentRequest(cleaned);
      setShipments((prev) =>
        prev.filter((item) => item.trackingId !== cleaned),
      );
      setApiNotice("");
    } catch (err) {
      throw new Error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to delete consignment from backend API.",
        { cause: err },
      );
    }
  };

  const handleUpdatePricingConfig = async (newConfig) => {
    try {
      const saved = await updatePricingConfigRequest(newConfig);
      const merged = normalizePricingConfig(saved);
      setPricingConfig(merged);
      setApiNotice("");
      return merged;
    } catch (err) {
      throw new Error(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to save pricing rules to backend API.",
        { cause: err },
      );
    }
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-slate-900 font-sans">
        <Navbar />

        {apiNotice && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-center">
            <span>{apiNotice}</span>
          </div>
        )}

        <main className="flex-1 flex flex-col">
          <Routes>
            <Route
              path="/"
              element={
                <LandingPage shipments={shipments} loading={loadingInitial} />
              }
            />
            <Route
              path="/track"
              element={
                <TrackingPage
                  shipments={shipments}
                  loadingInitial={loadingInitial}
                />
              }
            />
            <Route
              path="/ship"
              element={
                <ShipPage
                  onAddShipment={handleAddShipment}
                  pricingConfig={pricingConfig}
                />
              }
            />
            <Route path="/contact" element={<ContactPage />} />

            {/* 🔓 Public admin login */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* 🔒 Protected admin dashboard */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute>
                  <AdminPage
                    shipments={shipments}
                    onUpdateShipment={handleUpdateShipment}
                    onDeleteShipment={handleDeleteShipment}
                    pricingConfig={pricingConfig}
                    onUpdatePricingConfig={handleUpdatePricingConfig}
                    onRefreshShipments={loadInitialData}
                  />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  );
}
