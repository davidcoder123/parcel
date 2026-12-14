import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { MapPin, Clock, Copy, Check, AlertCircle, Loader2 } from "lucide-react";
import { trackConsignmentById } from "../api/swiftexApi";

export default function TrackingPage({
  shipments = [],
  loadingInitial = false,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlId = (searchParams.get("id") || "").trim().toUpperCase();

  const [query, setQuery] = useState(urlId);
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedId, setCopiedId] = useState("");

  useEffect(() => {
    let active = true;

    async function lookupShipment() {
      const targetId = urlId || shipments[0]?.trackingId || "";
      if (urlId) setQuery(urlId);

      if (!targetId) {
        if (active) {
          setSelectedShipment(null);
          setErrorMsg("");
        }
        return;
      }

      setIsLoading(true);
      setErrorMsg("");

      try {
        const data = await trackConsignmentById(targetId);
        if (active) {
          setSelectedShipment(data);
          setErrorMsg("");
        }
      } catch (err) {
        const localMatch = shipments.find(
          (item) => item.trackingId?.toUpperCase() === targetId,
        );
        if (active) {
          if (localMatch) {
            setSelectedShipment(localMatch);
            setErrorMsg("");
          } else {
            setSelectedShipment(null);
            setErrorMsg(
              err.response?.data?.message ||
                `No consignment found matching "${targetId}".`,
            );
          }
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    lookupShipment();
    return () => {
      active = false;
    };
  }, [urlId, shipments]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) return;
    setSearchParams({ id: cleaned });
  };

  const handleCopy = (id) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 2000);
  };

  const getStatusBadge = (status) => {
    if (status === "Delivered") {
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    }
    if (status === "On Hold") {
      return "bg-amber-50 text-amber-800 border-amber-200";
    }
    if (status === "In Transit") {
      return "bg-purple-50 text-[#4D148C] border-purple-200";
    }
    return "bg-orange-50 text-[#FF6600] border-orange-200";
  };

  return (
    <section className="max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 flex flex-col gap-6">
      {/* Search Card */}
      <div className="bg-white p-5 rounded-md border border-slate-200 flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h1 className="text-xl font-bold text-slate-900">Track a Shipment</h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>Quick test:</span>
            {shipments.slice(0, 3).map((s) => (
              <button
                key={s.trackingId}
                type="button"
                onClick={() => {
                  setQuery(s.trackingId);
                  setSearchParams({ id: s.trackingId });
                }}
                className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-[#4D148C] font-mono font-semibold cursor-pointer"
              >
                {s.trackingId}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row gap-2.5"
        >
          <input
            type="text"
            placeholder="Enter Tracking ID (e.g. FDX-849201)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 px-4 py-3 rounded border border-slate-300 text-sm font-medium focus:outline-none focus:border-[#4D148C]"
          />
          <button
            type="submit"
            disabled={isLoading}
            className="bg-[#FF6600] hover:bg-[#e65c00] disabled:opacity-60 text-white font-bold uppercase tracking-wider text-xs px-7 py-3.5 rounded transition cursor-pointer"
          >
            {isLoading ? "Tracking..." : "Track"}
          </button>
        </form>
      </div>

      {/* Loading Indicator */}
      {(isLoading || loadingInitial) && !selectedShipment && (
        <div className="bg-white p-8 rounded-md border border-slate-200 flex items-center justify-center gap-3 text-sm text-slate-600">
          <Loader2 className="w-5 h-5 animate-spin text-[#4D148C]" />
          <span>Fetching live tracking timeline...</span>
        </div>
      )}

      {/* Error State */}
      {!isLoading && errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md flex items-center gap-3 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Shipment Details */}
      {selectedShipment && (
        <div className="bg-white rounded-md border border-slate-200 flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Tracking ID
                </span>
                <span className="font-mono font-extrabold text-lg text-[#4D148C]">
                  {selectedShipment.trackingId}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(selectedShipment.trackingId)}
                  className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
                  title="Copy Tracking ID"
                >
                  {copiedId === selectedShipment.trackingId ? (
                    <Check className="w-4 h-4 text-emerald-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <p className="text-sm text-slate-600">
                Scheduled Delivery:{" "}
                <strong className="text-slate-900">
                  {selectedShipment.estimatedDelivery}
                </strong>
              </p>
            </div>

            <span
              className={`self-start sm:self-center px-3.5 py-1.5 rounded text-xs font-bold uppercase tracking-wider border ${getStatusBadge(
                selectedShipment.status,
              )}`}
            >
              {selectedShipment.status}
            </span>
          </div>

          {/* Route & Package Row */}
          <div className="flex flex-col md:flex-row border-b border-slate-200 bg-slate-50/70 divide-y md:divide-y-0 md:divide-x divide-slate-200">
            <div className="flex-1 p-5 flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                From
              </span>
              <span className="font-bold text-slate-900">
                {selectedShipment.sender?.city}
              </span>
              <span className="text-xs text-slate-600">
                {selectedShipment.sender?.name}
              </span>
            </div>

            <div className="flex-1 p-5 flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                To
              </span>
              <span className="font-bold text-slate-900">
                {selectedShipment.receiver?.city}
              </span>
              <span className="text-xs text-slate-600">
                {selectedShipment.receiver?.name}
              </span>
            </div>

            <div className="flex-1 p-5 flex flex-col gap-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Shipment Facts
              </span>
              <span className="font-bold text-slate-900">
                {selectedShipment.packageDetails?.serviceType}
              </span>
              <span className="text-xs text-slate-600">
                {selectedShipment.packageDetails?.description} •{" "}
                {selectedShipment.packageDetails?.weight}
                {selectedShipment.packageDetails?.length
                  ? ` • ${selectedShipment.packageDetails.length}`
                  : ""}
              </span>
            </div>
          </div>

          {/* Travel History */}
          <div className="p-6 flex flex-col gap-5">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#4D148C]" />
              Travel History
            </h2>

            <div className="flex flex-col gap-6 border-l-2 border-slate-200 ml-2.5 pl-6">
              {[...(selectedShipment.history || [])]
                .reverse()
                .map((step, index) => {
                  const isCurrent = index === 0;
                  return (
                    <div key={index} className="relative flex flex-col gap-1">
                      <span
                        className={`w-3.5 h-3.5 rounded-full absolute -left-[31px] top-1 ring-4 ring-white ${
                          isCurrent ? "bg-[#FF6600]" : "bg-[#4D148C]"
                        }`}
                      />
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <span className="text-sm font-bold text-slate-900">
                          {step.status}
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          {step.timestamp}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-medium text-slate-600">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>{step.location}</span>
                      </div>
                      <p className="text-xs text-slate-500">{step.note}</p>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
