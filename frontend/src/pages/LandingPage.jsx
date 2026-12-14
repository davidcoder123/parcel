import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Package,
  Search,
  ArrowRight,
  ShieldCheck,
  Globe,
  Zap,
} from "lucide-react";
import About from "../landingpageComponents/About";
import Goals from "../landingpageComponents/Goals";
import Reliability from "../landingpageComponents/Reliability";
import Services from "../landingpageComponents/Services";
import Testimonials from "../landingpageComponents/Testimonials";
import ScrollToTop from "../landingpageComponents/ScrollToTop";

export default function LandingPage({ shipments = [], loading = false }) {
  const [trackingInput, setTrackingInput] = useState("");
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const cleaned = trackingInput.trim().toUpperCase();
    if (!cleaned) {
      navigate("/track");
      return;
    }
    navigate(`/track?id=${encodeURIComponent(cleaned)}`);
  };

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="bg-[#4D148C] text-white py-16 sm:py-24 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6600] mb-3">
            Global & Nationwide Express Delivery
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight max-w-2xl">
            Ship, manage, and track every consignment in real time.
          </h1>
          <p className="text-purple-100 mt-4 text-sm sm:text-base max-w-xl">
            Fast, reliable parcel logistics with instant tracking visibility
            from pickup to doorstep delivery.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 w-full max-w-xl flex flex-col sm:flex-row bg-white p-1.5 rounded-md shadow-lg gap-1.5"
          >
            <div className="flex-1 flex items-center px-3">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="TRACKING ID (e.g. FDX-849201)"
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                className="w-full px-3 py-3 text-sm sm:text-base text-slate-900 placeholder-slate-400 font-medium focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="bg-[#FF6600] hover:bg-[#e65c00] text-white font-bold uppercase tracking-wider text-sm px-7 py-3.5 rounded transition cursor-pointer shrink-0"
            >
              Track
            </button>
          </form>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-purple-200">
            {loading ? (
              <span>Loading live tracking IDs...</span>
            ) : (
              <>
                {/* <span>Sample IDs:</span>
                {shipments.slice(0, 3).map((s) => (
                  <Link
                    key={s.trackingId}
                    to={`/track?id=${s.trackingId}`}
                    className="px-2.5 py-1 rounded bg-purple-900/70 hover:bg-purple-800 text-white font-mono transition"
                  >
                    {s.trackingId}
                  </Link>
                ))} */}
              </>
            )}
          </div>
        </div>
      </section>

      {/* Quick Action Strip */}
      {/* <section className="max-w-5xl w-full mx-auto px-4 sm:px-6 -mt-8">
        <div className="bg-white rounded-md shadow-sm border border-slate-200 p-5 sm:p-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-11 h-11 rounded bg-purple-50 text-[#4D148C] flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <h2 className="text-base font-bold text-slate-900">
                Need to send a consignment?
              </h2>
              <p className="text-xs sm:text-sm text-slate-500">
                Calculate rates by weight & length, pick your currency, and
                print an instant waybill receipt.
              </p>
            </div>
          </div>
          <Link
            to="/ship"
            className="flex items-center justify-center gap-2 border-2 border-[#4D148C] text-[#4D148C] hover:bg-[#4D148C] hover:text-white font-bold text-xs uppercase tracking-wider px-5 py-3 rounded transition shrink-0"
          >
            Create Consignment <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section> */}

      {/* Features */}
      <section className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-1 bg-white p-6 rounded-md border border-slate-200 flex flex-col gap-3">
            <Zap className="w-6 h-6 text-[#FF6600]" />
            <h3 className="text-base font-bold text-slate-900">
              Priority Express
            </h3>
            <p className="text-sm md:text-[1.1em] text-slate-900 leading-relaxed">
              Next-business-day air and ground transit across major hubs with
              clear delivery estimates.
            </p>
          </div>

          <div className="flex-1 bg-white p-6 rounded-md border border-slate-200 flex flex-col gap-3">
            <Globe className="w-6 h-6 text-[#4D148C]" />
            <h3 className="text-base font-bold text-slate-900">
              Checkpoint Visibility
            </h3>
            <p className="text-sm md:text-[1.1em] text-slate-900  leading-relaxed">
              Every hub scan updates your shipment timeline immediately using
              your unique tracking reference.
            </p>
          </div>

          <div className="flex-1 bg-white p-6 rounded-md border border-slate-200 flex flex-col gap-3">
            <ShieldCheck className="w-6 h-6 text-[#FF6600]" />
            <h3 className="text-base font-bold text-slate-900">
              Verified Delivery
            </h3>
            <p className="text-sm md:text-[1.1em] text-slate-900  leading-relaxed">
              Recipient confirmation and timestamped transit logs on every
              consignment.
            </p>
          </div>
        </div>
      </section>
      <About />
      <Services />
      <Goals />
      <Reliability />
      <Testimonials />
      <ScrollToTop />
    </div>
  );
}
