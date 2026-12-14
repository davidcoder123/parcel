import React from "react";
import { Link } from "react-router-dom";
import { PhoneCall } from "lucide-react";

const MAIN_CARGO_IMAGE =
  "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=80";

const SECONDARY_CARGO_IMAGE =
  "https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=700&q=80";

export default function About() {
  return (
    <section className="w-full bg-white py-16 md:py-40 px-4 sm:px-6 overflow-hidden">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-12 lg:gap-14">
        {/* Left Column: Copy & CTA */}
        <div className="w-full lg:w-[46%] flex flex-col items-start gap-5">
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.15] text-[#4D148C]">
            Providing full range{" "}
            <span className="text-[#FF6600]">of transportation</span>
          </h2>

          <p className="text-sm md:text-[1.1em] text-slate-900 leading-relaxed">
            SwiftEx connects senders and recipients across regional hubs and
            international corridors with dependable express freight, transparent
            weight-and-length pricing, and real-time checkpoint tracking.
          </p>

          <p className="text-sm md:text-[1.1em] text-slate-900 leading-relaxed">
            From urgent overnight documents to oversized commercial cargo, our
            operations team coordinates every leg so your shipments move
            smoothly from pickup to doorstep delivery.
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-6 sm:gap-8">
            <Link
              to="/contact"
              className="bg-[#FF6600] hover:bg-[#e65c00] text-white font-semibold text-sm px-7 py-3.5 rounded-md transition shadow-sm"
            >
              Discover More
            </Link>

            <a
              href="tel:+17543147822"
              className="flex items-center gap-3 group"
            >
              <span className="w-10 h-10 rounded-full bg-orange-50 text-[#FF6600] flex items-center justify-center shrink-0 group-hover:bg-[#FF6600] group-hover:text-white transition">
                <PhoneCall className="w-5 h-5" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-xs font-medium text-slate-500">
                  Call Anytime
                </span>
                <span className="text-sm font-bold text-[#4D148C] group-hover:text-[#FF6600] transition">
                  +1 (754) 314-7822
                </span>
              </span>
            </a>
          </div>
        </div>

        {/* Right Column: Layered Imagery & Experience Badge */}
        <div className="w-full lg:w-[54%] relative pb-12 sm:pb-16 pr-0 sm:pr-6">
          {/* Decorative Dot Matrix (bottom-left of main photo) */}
          <div
            aria-hidden="true"
            className="hidden sm:flex flex-col gap-2.5 absolute left-4 bottom-2 z-0"
          >
            {Array.from({ length: 7 }).map((_, rowIdx) => (
              <div key={rowIdx} className="flex items-center gap-2.5">
                {Array.from({ length: 11 }).map((__, colIdx) => (
                  <span
                    key={colIdx}
                    className="w-1 h-1 rounded-full bg-[#4D148C]/35"
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Main Cargo Ship Image */}
          <div className="relative z-10 w-full sm:w-[86%] rounded-xl overflow-hidden shadow-md border border-slate-100">
            <img
              src={MAIN_CARGO_IMAGE}
              alt="Container cargo ship approaching port terminal"
              className="w-full h-64 sm:h-80 object-cover block"
            />
          </div>

          {/* Overlapping "20+ Years Of Experience" Card */}
          <div className="relative sm:absolute z-20 mt-4 sm:mt-0 sm:right-28 lg:right-32 sm:bottom-4 bg-white rounded-lg shadow-xl border border-slate-100 px-6 py-5 flex flex-col items-center text-center min-w-[175px]">
            <span className="text-3xl sm:text-4xl font-extrabold text-[#FF6600] leading-none">
              20+
            </span>
            <span className="text-xs font-bold text-[#4D148C] mt-2">
              Years Of Experience
            </span>
          </div>

          {/* Secondary Inset Image (bottom-right) */}
          <div className="relative sm:absolute z-10 mt-4 sm:mt-0 sm:right-0 sm:bottom-0 w-full sm:w-56 md:w-64 rounded-xl overflow-hidden shadow-lg border-4 border-white">
            <img
              src={SECONDARY_CARGO_IMAGE}
              alt="Logistics vessel and port crane at sunset"
              className="w-full h-40 sm:h-36 object-cover block"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
