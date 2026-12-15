import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  MapPin,
  PackageCheck,
  ExternalLink,
  Search,
  X,
  Sliders,
  AlertCircle,
  Trash2,
  CalendarClock,
  Calendar,
  Plus,
} from "lucide-react";
import { defaultPricingConfig } from "../data/mockShipments";

const STATUS_OPTIONS = [
  "Shipment Information Sent",
  "Picked Up",
  "In Transit",
  "On Hold",
  "Out for Delivery",
  "Delivered",
];

const FILTER_TABS = ["All", ...STATUS_OPTIONS];

const FALLBACK_PRICING = defaultPricingConfig || {
  perKgRateUsd: 3.5,
  perCmRateUsd: 0.25,
  oversizeThresholdCm: 100,
  oversizeFeeUsd: 12,
  taxRatePercent: 7.5,
  serviceBaseUsd: {
    "Priority Overnight": 25,
    "Standard Express": 15,
    "Same-Day Freight": 40,
  },
  currencyRates: {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
  },
  extraFees: [],
};

function toDatetimeLocalValue(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  const year = date.getFullYear();
  const month = pad(date.getMonth() + 1);
  const day = pad(date.getDate());
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function formatCustomTimestamp(datetimeLocalStr) {
  const parsed = datetimeLocalStr ? new Date(datetimeLocalStr) : new Date();
  const target = Number.isNaN(parsed.getTime()) ? new Date() : parsed;

  return target.toLocaleString("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDateInputToDisplay(yyyyMmDd) {
  if (!yyyyMmDd) return "";
  const [y, m, d] = yyyyMmDd.split("-").map(Number);
  if (!y || !m || !d) return yyyyMmDd;
  const target = new Date(y, m - 1, d);
  return target.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "2-digit",
    year: "numeric",
  });
}

function createFeeId(label = "fee") {
  const slug = label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "fee"}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export default function AdminPage({
  shipments = [],
  onUpdateShipment,
  onDeleteShipment,
  pricingConfig = FALLBACK_PRICING,
  onUpdatePricingConfig,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [selectedId, setSelectedId] = useState("");
  const [status, setStatus] = useState("In Transit");
  const [location, setLocation] = useState("");
  const [estimatedDelivery, setEstimatedDelivery] = useState("");
  const [checkpointTime, setCheckpointTime] = useState(() =>
    toDatetimeLocalValue(),
  );
  const [note, setNote] = useState("");
  const [savedMessage, setSavedMessage] = useState("");
  const [statusError, setStatusError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState("");

  const [rateForm, setRateForm] = useState({
    perKgRateUsd: String(FALLBACK_PRICING.perKgRateUsd),
    perCmRateUsd: String(FALLBACK_PRICING.perCmRateUsd),
    oversizeThresholdCm: String(FALLBACK_PRICING.oversizeThresholdCm),
    oversizeFeeUsd: String(FALLBACK_PRICING.oversizeFeeUsd),
    taxRatePercent: String(FALLBACK_PRICING.taxRatePercent),
    priorityOvernightUsd: String(
      FALLBACK_PRICING.serviceBaseUsd["Priority Overnight"],
    ),
    standardExpressUsd: String(
      FALLBACK_PRICING.serviceBaseUsd["Standard Express"],
    ),
    sameDayFreightUsd: String(
      FALLBACK_PRICING.serviceBaseUsd["Same-Day Freight"],
    ),
    eurRate: String(FALLBACK_PRICING.currencyRates.EUR),
    gbpRate: String(FALLBACK_PRICING.currencyRates.GBP),
  });

  const [extraFees, setExtraFees] = useState([]);
  const [newFeeLabel, setNewFeeLabel] = useState("");
  const [newFeeAmountUsd, setNewFeeAmountUsd] = useState("");

  const [pricingSavedMsg, setPricingSavedMsg] = useState("");
  const [pricingError, setPricingError] = useState("");
  const [savingPricing, setSavingPricing] = useState(false);

  useEffect(() => {
    const cfg = pricingConfig || FALLBACK_PRICING;
    const services = cfg.serviceBaseUsd || FALLBACK_PRICING.serviceBaseUsd;
    const rates = cfg.currencyRates || FALLBACK_PRICING.currencyRates;

    setRateForm({
      perKgRateUsd: String(cfg.perKgRateUsd ?? FALLBACK_PRICING.perKgRateUsd),
      perCmRateUsd: String(cfg.perCmRateUsd ?? FALLBACK_PRICING.perCmRateUsd),
      oversizeThresholdCm: String(
        cfg.oversizeThresholdCm ?? FALLBACK_PRICING.oversizeThresholdCm,
      ),
      oversizeFeeUsd: String(
        cfg.oversizeFeeUsd ?? FALLBACK_PRICING.oversizeFeeUsd,
      ),
      taxRatePercent: String(
        cfg.taxRatePercent ?? FALLBACK_PRICING.taxRatePercent,
      ),
      priorityOvernightUsd: String(
        services["Priority Overnight"] ??
          FALLBACK_PRICING.serviceBaseUsd["Priority Overnight"],
      ),
      standardExpressUsd: String(
        services["Standard Express"] ??
          FALLBACK_PRICING.serviceBaseUsd["Standard Express"],
      ),
      sameDayFreightUsd: String(
        services["Same-Day Freight"] ??
          FALLBACK_PRICING.serviceBaseUsd["Same-Day Freight"],
      ),
      eurRate: String(rates.EUR ?? FALLBACK_PRICING.currencyRates.EUR),
      gbpRate: String(rates.GBP ?? FALLBACK_PRICING.currencyRates.GBP),
    });

    setExtraFees(
      Array.isArray(cfg.extraFees)
        ? cfg.extraFees.map((fee, idx) => ({
            id: fee.id || createFeeId(fee.label || `fee-${idx}`),
            label: fee.label || "",
            amountUsd: String(fee.amountUsd ?? 0),
            active: fee.active !== false,
          }))
        : [],
    );
  }, [pricingConfig]);

  const filteredShipments = useMemo(() => {
    const list = Array.isArray(shipments) ? shipments : [];
    const cleanedSearch = searchQuery.trim().toUpperCase();

    return list.filter((item) => {
      if (!item) return false;
      const matchesStatus =
        statusFilter === "All" || item.status === statusFilter;
      const matchesTracking =
        !cleanedSearch ||
        (item.trackingId || "").toUpperCase().includes(cleanedSearch) ||
        (item.sender?.city || "").toUpperCase().includes(cleanedSearch) ||
        (item.receiver?.city || "").toUpperCase().includes(cleanedSearch);

      return matchesStatus && matchesTracking;
    });
  }, [shipments, searchQuery, statusFilter]);

  const activeShipment = useMemo(() => {
    if (filteredShipments.length === 0) return null;
    return (
      filteredShipments.find((item) => item.trackingId === selectedId) ||
      filteredShipments[0]
    );
  }, [filteredShipments, selectedId]);

  useEffect(() => {
    if (activeShipment) {
      setSelectedId(activeShipment.trackingId);
      setStatus(activeShipment.status || "In Transit");
      setEstimatedDelivery(activeShipment.estimatedDelivery || "");
    } else {
      setSelectedId("");
      setEstimatedDelivery("");
    }
  }, [activeShipment]);

  const handleSelectShipment = (shipment) => {
    setSelectedId(shipment.trackingId);
    setStatus(shipment.status || "In Transit");
    setEstimatedDelivery(shipment.estimatedDelivery || "");
    setSavedMessage("");
    setStatusError("");
    setConfirmDeleteId("");
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setStatusFilter("All");
    setConfirmDeleteId("");
  };

  const handleUpdateSubmit = async (e) => {
    e.preventDefault();
    if (!activeShipment || !location.trim()) return;

    setUpdatingStatus(true);
    setSavedMessage("");
    setStatusError("");

    const formattedTime = formatCustomTimestamp(checkpointTime);

    try {
      if (typeof onUpdateShipment === "function") {
        await onUpdateShipment(activeShipment.trackingId, {
          status,
          location: location.trim(),
          timestamp: formattedTime,
          estimatedDelivery: estimatedDelivery.trim(),
          note:
            note.trim() || `Status updated to ${status} at ${location.trim()}.`,
        });
      }
      setLocation("");
      setNote("");
      setCheckpointTime(toDatetimeLocalValue());
      setSavedMessage(
        `Saved ${activeShipment.trackingId} → ${status} (${formattedTime}).`,
      );
    } catch (err) {
      setStatusError(err.message || "Could not update consignment status.");
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDeleteClick = (trackingId) => {
    if (!trackingId) return;
    if (confirmDeleteId !== trackingId) {
      setConfirmDeleteId(trackingId);
      return;
    }

    executeDelete(trackingId);
  };

  const executeDelete = async (trackingId) => {
    if (typeof onDeleteShipment !== "function") return;

    setDeletingId(trackingId);
    setSavedMessage("");
    setStatusError("");

    try {
      await onDeleteShipment(trackingId);
      setConfirmDeleteId("");
      setSavedMessage(`Deleted consignment ${trackingId}.`);
    } catch (err) {
      setStatusError(err.message || "Could not delete consignment.");
    } finally {
      setDeletingId("");
    }
  };

  const handleAddExtraFee = () => {
    const cleanLabel = newFeeLabel.trim();
    const parsedAmount = parseFloat(newFeeAmountUsd);
    if (!cleanLabel || Number.isNaN(parsedAmount) || parsedAmount < 0) return;

    setExtraFees((prev) => [
      ...prev,
      {
        id: createFeeId(cleanLabel),
        label: cleanLabel,
        amountUsd: String(parsedAmount),
        active: true,
      },
    ]);
    setNewFeeLabel("");
    setNewFeeAmountUsd("");
  };

  const handleExtraFeeChange = (id, field, value) => {
    setExtraFees((prev) =>
      prev.map((fee) => (fee.id === id ? { ...fee, [field]: value } : fee)),
    );
  };

  const handleRemoveExtraFee = (id) => {
    setExtraFees((prev) => prev.filter((fee) => fee.id !== id));
  };

  const handleSavePricingRules = async (e) => {
    e.preventDefault();
    setSavingPricing(true);
    setPricingSavedMsg("");
    setPricingError("");

    const normalizedExtraFees = extraFees
      .map((fee) => ({
        id: fee.id || createFeeId(fee.label),
        label: String(fee.label || "").trim(),
        amountUsd: Math.max(0, parseFloat(fee.amountUsd) || 0),
        active: fee.active !== false,
      }))
      .filter((fee) => fee.label.length > 0);

    const updatedConfig = {
      perKgRateUsd: Math.max(0, parseFloat(rateForm.perKgRateUsd) || 0),
      perCmRateUsd: Math.max(0, parseFloat(rateForm.perCmRateUsd) || 0),
      oversizeThresholdCm: Math.max(
        1,
        parseFloat(rateForm.oversizeThresholdCm) || 100,
      ),
      oversizeFeeUsd: Math.max(0, parseFloat(rateForm.oversizeFeeUsd) || 0),
      taxRatePercent: Math.min(
        100,
        Math.max(0, parseFloat(rateForm.taxRatePercent) || 0),
      ),
      serviceBaseUsd: {
        "Priority Overnight": Math.max(
          0,
          parseFloat(rateForm.priorityOvernightUsd) || 0,
        ),
        "Standard Express": Math.max(
          0,
          parseFloat(rateForm.standardExpressUsd) || 0,
        ),
        "Same-Day Freight": Math.max(
          0,
          parseFloat(rateForm.sameDayFreightUsd) || 0,
        ),
      },
      currencyRates: {
        USD: 1,
        EUR: Math.max(0.0001, parseFloat(rateForm.eurRate) || 0.92),
        GBP: Math.max(0.0001, parseFloat(rateForm.gbpRate) || 0.79),
      },
      extraFees: normalizedExtraFees,
    };

    try {
      const saved =
        typeof onUpdatePricingConfig === "function"
          ? await onUpdatePricingConfig(updatedConfig)
          : updatedConfig;

      setPricingSavedMsg(
        `Saved pricing rules ($${Number(saved.perKgRateUsd).toFixed(
          2,
        )}/kg, $${Number(saved.perCmRateUsd).toFixed(2)}/cm, ${
          saved.taxRatePercent
        }% tax, ${normalizedExtraFees.length} extra ${
          normalizedExtraFees.length === 1 ? "fee" : "fees"
        }).`,
      );
    } catch (err) {
      setPricingError(err.message || "Could not save pricing rules.");
    } finally {
      setSavingPricing(false);
    }
  };

  const getStatusBadge = (currentStatus) => {
    if (currentStatus === "Delivered") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (currentStatus === "On Hold") {
      return "bg-amber-50 text-amber-800 border-amber-200";
    }
    if (currentStatus === "In Transit") {
      return "bg-purple-50 text-[#4D148C] border-purple-200";
    }
    return "bg-orange-50 text-[#FF6600] border-orange-200";
  };

  const totalShipments = Array.isArray(shipments) ? shipments.length : 0;

  return (
    <section className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#FF6600]">
            Operations Console
          </span>
          <h1 className="text-2xl font-bold text-slate-900">
            Consignment Status & Pricing Rules
          </h1>
        </div>
        <span className="text-xs font-medium text-slate-500">
          Showing {filteredShipments.length} of {totalShipments}{" "}
          {totalShipments === 1 ? "consignment" : "consignments"}
        </span>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-md border border-slate-200 p-4 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 flex items-center">
            <Search className="w-4 h-4 text-slate-400 left-3.5 absolute pointer-events-none" />
            <input
              type="text"
              placeholder="Search by Tracking ID or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-9 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="right-2.5 absolute text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {(searchQuery || statusFilter !== "All") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-bold uppercase tracking-wider text-[#4D148C] hover:underline self-start sm:self-center cursor-pointer shrink-0"
            >
              Reset Filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => {
            const isActive = statusFilter === tab;
            const count =
              tab === "All"
                ? totalShipments
                : (shipments || []).filter((s) => s && s.status === tab).length;

            return (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setStatusFilter(tab);
                  setSavedMessage("");
                }}
                className={`px-3 py-1.5 rounded text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer border ${
                  isActive
                    ? "bg-[#4D148C] text-white border-[#4D148C]"
                    : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[11px] font-mono ${
                    isActive
                      ? "bg-purple-900 text-purple-100"
                      : "bg-white text-slate-500 border border-slate-200"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Status Update Workspace */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <div className="w-full lg:w-2/5 bg-white rounded-md border border-slate-200 p-4 flex flex-col gap-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            Matching Consignments
          </h2>

          {filteredShipments.length === 0 ? (
            <div className="p-6 text-center border border-dashed border-slate-200 rounded flex flex-col items-center gap-2">
              <p className="text-sm font-medium text-slate-700">
                No consignments match your filter.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-1 text-xs font-bold uppercase tracking-wider text-[#FF6600] hover:underline cursor-pointer"
              >
                Show All Consignments
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {filteredShipments.map((item) => {
                const isSelected =
                  item.trackingId === activeShipment?.trackingId;
                return (
                  <button
                    key={item.trackingId}
                    type="button"
                    onClick={() => handleSelectShipment(item)}
                    className={`w-full text-left p-3.5 rounded border transition flex flex-col gap-1.5 cursor-pointer ${
                      isSelected
                        ? "border-[#4D148C] bg-purple-50/40"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono font-bold text-sm text-[#4D148C]">
                        {item.trackingId}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded text-[11px] font-bold border ${getStatusBadge(
                          item.status,
                        )}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <span className="text-xs text-slate-700 font-medium">
                      {item.sender?.city || "Origin"} →{" "}
                      {item.receiver?.city || "Destination"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {item.packageDetails?.description || "Parcel"} (
                      {item.packageDetails?.weight || "N/A"})
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="w-full lg:w-3/5 bg-white rounded-md border border-slate-200 p-6 flex flex-col gap-6">
          {!activeShipment ? (
            <p className="py-8 text-center text-sm font-medium text-slate-600">
              Select a consignment from the list to update or delete it.
            </p>
          ) : (
            <>
              <div className="pb-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-lg text-slate-900">
                      {activeShipment.trackingId}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded text-xs font-bold border ${getStatusBadge(
                        activeShipment.status,
                      )}`}
                    >
                      {activeShipment.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {activeShipment.sender?.name} ({activeShipment.sender?.city}
                    ) → {activeShipment.receiver?.name} (
                    {activeShipment.receiver?.city})
                  </p>
                  <p className="text-xs text-slate-500">
                    Scheduled Delivery:{" "}
                    <strong className="text-slate-700">
                      {activeShipment.estimatedDelivery || "Not set"}
                    </strong>
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <Link
                    to={`/track?id=${activeShipment.trackingId}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#4D148C] hover:underline"
                  >
                    View Public Tracker <ExternalLink className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    type="button"
                    disabled={deletingId === activeShipment.trackingId}
                    onClick={() => handleDeleteClick(activeShipment.trackingId)}
                    className={`inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider disabled:opacity-50 cursor-pointer ${
                      confirmDeleteId === activeShipment.trackingId
                        ? "text-white bg-red-600 hover:bg-red-700 px-2.5 py-1 rounded"
                        : "text-red-600 hover:text-red-700"
                    }`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {deletingId === activeShipment.trackingId
                      ? "Deleting..."
                      : confirmDeleteId === activeShipment.trackingId
                        ? "Confirm Delete"
                        : "Delete"}
                  </button>
                </div>
              </div>

              {savedMessage && (
                <div className="p-3.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{savedMessage}</span>
                </div>
              )}

              {statusError && (
                <div className="p-3.5 rounded bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{statusError}</span>
                </div>
              )}

              <form
                onSubmit={handleUpdateSubmit}
                className="flex flex-col gap-4"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      New Status
                    </label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm bg-white focus:outline-none focus:border-[#4D148C]"
                    >
                      {STATUS_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex-1 flex flex-col gap-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Current Location / Hub
                    </label>
                    <div className="relative flex items-center">
                      <MapPin className="w-4 h-4 text-slate-400 left-3 absolute pointer-events-none" />
                      <input
                        required
                        type="text"
                        placeholder="e.g. Onitsha Transit Hub"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                      />
                    </div>
                  </div>
                </div>

                {/* Scheduled Delivery Date & Checkpoint Date/Time */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Scheduled Delivery Date
                      </label>
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#4D148C] hover:underline cursor-pointer">
                        Pick Date
                        <input
                          type="date"
                          onChange={(e) => {
                            if (e.target.value) {
                              setEstimatedDelivery(
                                formatDateInputToDisplay(e.target.value),
                              );
                            }
                          }}
                          className="sr-only"
                        />
                      </label>
                    </div>
                    <div className="relative flex items-center">
                      <Calendar className="w-4 h-4 text-slate-400 left-3 absolute pointer-events-none" />
                      <input
                        type="text"
                        placeholder="e.g. Fri, Dec 18, 2026"
                        value={estimatedDelivery}
                        onChange={(e) => setEstimatedDelivery(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                      />
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Checkpoint Date & Time
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setCheckpointTime(toDatetimeLocalValue())
                        }
                        className="text-[11px] font-bold uppercase tracking-wider text-[#4D148C] hover:underline cursor-pointer"
                      >
                        Use Current Time
                      </button>
                    </div>
                    <div className="relative flex items-center">
                      <CalendarClock className="w-4 h-4 text-slate-400 left-3 absolute pointer-events-none" />
                      <input
                        type="datetime-local"
                        value={checkpointTime}
                        onChange={(e) => setCheckpointTime(e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Checkpoint Note (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Cleared hub scan and loaded onto linehaul vehicle."
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={updatingStatus}
                    className="w-full sm:w-auto bg-[#FF6600] hover:bg-[#e65c00] disabled:opacity-60 text-white font-bold uppercase tracking-wider text-xs px-7 py-3 rounded transition cursor-pointer flex items-center justify-center gap-2"
                  >
                    <PackageCheck className="w-4 h-4" />
                    {updatingStatus ? "Saving..." : "Post Status Update"}
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>

      {/* Pricing Rules Section */}
      <div className="bg-white rounded-md border border-slate-200 p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-200">
          <Sliders className="w-5 h-5 text-[#4D148C]" />
          <div className="flex flex-col">
            <h2 className="text-lg font-bold text-slate-900">
              Pricing Rules: Weight, Length, Extra Fees & Tax
            </h2>
            <p className="text-xs text-slate-500">
              Base rates and extra fees are entered in USD ($) and converted
              automatically to EUR (€) and GBP (£).
            </p>
          </div>
        </div>

        {pricingSavedMsg && (
          <div className="p-3.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{pricingSavedMsg}</span>
          </div>
        )}

        {pricingError && (
          <div className="p-3.5 rounded bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{pricingError}</span>
          </div>
        )}

        <form onSubmit={handleSavePricingRules} className="flex flex-col gap-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Weight Rate ($ per kg)
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={rateForm.perKgRateUsd}
                onChange={(e) =>
                  setRateForm({ ...rateForm, perKgRateUsd: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
              />
            </div>

            <div className="flex-1 flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Length Rate ($ per cm)
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={rateForm.perCmRateUsd}
                onChange={(e) =>
                  setRateForm({ ...rateForm, perCmRateUsd: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
              />
            </div>

            <div className="flex-1 flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Oversize Limit (cm)
              </label>
              <input
                required
                type="number"
                step="1"
                min="1"
                value={rateForm.oversizeThresholdCm}
                onChange={(e) =>
                  setRateForm({
                    ...rateForm,
                    oversizeThresholdCm: e.target.value,
                  })
                }
                className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
              />
            </div>

            <div className="flex-1 flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Oversize Surcharge ($)
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={rateForm.oversizeFeeUsd}
                onChange={(e) =>
                  setRateForm({ ...rateForm, oversizeFeeUsd: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
              />
            </div>

            <div className="flex-1 flex flex-col gap-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Tax Rate (%)
              </label>
              <input
                required
                type="number"
                step="0.1"
                min="0"
                max="100"
                value={rateForm.taxRatePercent}
                onChange={(e) =>
                  setRateForm({ ...rateForm, taxRatePercent: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
              />
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 pt-4 border-t border-slate-200">
            <div className="flex-1 flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4D148C]">
                Service Base Fees (USD $)
              </span>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 flex flex-col gap-1">
                  <span className="text-[11px] text-slate-500">
                    Priority Overnight
                  </span>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    value={rateForm.priorityOvernightUsd}
                    onChange={(e) =>
                      setRateForm({
                        ...rateForm,
                        priorityOvernightUsd: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
                  />
                </div>

                <div className="flex-1 flex flex-col gap-1">
                  <span className="text-[11px] text-slate-500">
                    Standard Express
                  </span>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    value={rateForm.standardExpressUsd}
                    onChange={(e) =>
                      setRateForm({
                        ...rateForm,
                        standardExpressUsd: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
                  />
                </div>

                <div className="flex-1 flex flex-col gap-1">
                  <span className="text-[11px] text-slate-500">
                    Same-Day Freight
                  </span>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="0"
                    value={rateForm.sameDayFreightUsd}
                    onChange={(e) =>
                      setRateForm({
                        ...rateForm,
                        sameDayFreightUsd: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
                  />
                </div>
              </div>
            </div>

            <div className="flex-1 flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4D148C]">
                Currency Conversion Rates (vs 1 USD)
              </span>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="flex-1 flex flex-col gap-1">
                  <span className="text-[11px] text-slate-500">
                    EUR (€) Rate
                  </span>
                  <input
                    required
                    type="number"
                    step="0.0001"
                    min="0.0001"
                    value={rateForm.eurRate}
                    onChange={(e) =>
                      setRateForm({ ...rateForm, eurRate: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
                  />
                </div>

                <div className="flex-1 flex flex-col gap-1">
                  <span className="text-[11px] text-slate-500">
                    GBP (£) Rate
                  </span>
                  <input
                    required
                    type="number"
                    step="0.0001"
                    min="0.0001"
                    value={rateForm.gbpRate}
                    onChange={(e) =>
                      setRateForm({ ...rateForm, gbpRate: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3 pt-4 border-t border-slate-200">
            <span className="text-xs font-bold uppercase tracking-wider text-[#4D148C]">
              Extra Fees (USD $)
            </span>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Fee label (e.g. Fragile Handling)"
                value={newFeeLabel}
                onChange={(e) => setNewFeeLabel(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded border border-slate-300 text-sm focus:outline-none focus:border-[#4D148C]"
              />
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="Amount USD"
                value={newFeeAmountUsd}
                onChange={(e) => setNewFeeAmountUsd(e.target.value)}
                className="w-full sm:w-40 px-3.5 py-2 rounded border border-slate-300 text-sm font-mono focus:outline-none focus:border-[#4D148C]"
              />
              <button
                type="button"
                onClick={handleAddExtraFee}
                className="px-4 py-2 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Fee
              </button>
            </div>

            {extraFees.length > 0 && (
              <div className="flex flex-col gap-2">
                {extraFees.map((fee) => (
                  <div
                    key={fee.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-2.5 rounded border border-slate-200 bg-slate-50/60"
                  >
                    <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={fee.active !== false}
                        onChange={(e) =>
                          handleExtraFeeChange(
                            fee.id,
                            "active",
                            e.target.checked,
                          )
                        }
                        className="rounded border-slate-300 text-[#4D148C] focus:ring-[#4D148C]"
                      />
                      Active
                    </label>
                    <input
                      type="text"
                      value={fee.label}
                      onChange={(e) =>
                        handleExtraFeeChange(fee.id, "label", e.target.value)
                      }
                      className="flex-1 px-3 py-1.5 rounded border border-slate-300 bg-white text-sm"
                    />
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={fee.amountUsd}
                      onChange={(e) =>
                        handleExtraFeeChange(
                          fee.id,
                          "amountUsd",
                          e.target.value,
                        )
                      }
                      className="w-full sm:w-32 px-3 py-1.5 rounded border border-slate-300 bg-white text-sm font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveExtraFee(fee.id)}
                      className="text-xs font-bold uppercase tracking-wider text-red-600 hover:text-red-700 px-2 py-1 cursor-pointer self-end sm:self-center"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingPricing}
              className="w-full sm:w-auto bg-[#4D148C] hover:bg-[#3d0f70] disabled:opacity-60 text-white font-bold uppercase tracking-wider text-xs px-7 py-3 rounded transition cursor-pointer"
            >
              {savingPricing ? "Saving Rules..." : "Save Pricing Rules"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
