import React from "react";
import { Link } from "react-router-dom";
import { Ship, Plane, Truck, ArrowRight } from "lucide-react";

const SERVICES = [
  {
    title: "Ocean Freight",
    serviceType: "Standard Express",
    icon: Ship,
    image:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=900&q=80",
    alt: "Container ship sailing across ocean at sunset",
  },
  {
    title: "Air Freight",
    serviceType: "Priority Overnight",
    icon: Plane,
    image:
      "https://images.unsplash.com/photo-1540962351504-03099e0a754b?auto=format&fit=crop&w=900&q=80",
    alt: "Air cargo loading onto aircraft on tarmac",
  },
  {
    title: "Cargo Freight",
    serviceType: "Same-Day Freight",
    icon: Truck,
    image:
      "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80",
    alt: "Shipping containers and freight trucks at port terminal",
  },
];

export default function Services() {
  return (
    <section className="w-full bg-[#F8F9FA] py-16 md:py-40 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col items-center gap-12">
        {/* Centered Header */}
        <div className="max-w-xl text-center flex flex-col items-center gap-3">
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#4D148C]">
            Explore our <span className="text-[#FF6600]">services</span>
          </h2>
          <p className="text-sm md:text-[1.1em] text-slate-600 leading-relaxed">
            Flexible sea, air, and overland freight options tailored to your
            parcel weight, dimensions, and delivery timeline.
          </p>
        </div>

        {/* 3-Card Row (Flexbox) */}
        <div className="w-full flex flex-col md:flex-row gap-8 lg:gap-7">
          {SERVICES.map((service) => {
            const IconComponent = service.icon;

            return (
              <div
                key={service.title}
                className="flex-1 flex flex-col pb-6 group"
              >
                {/* Photo Container with Overflow Clipping & Zoom-In Hover */}
                <div className="relative w-full h-56 sm:h-60 rounded-xl overflow-hidden shadow-sm bg-slate-200">
                  <img
                    src={service.image}
                    alt={service.alt}
                    className="w-full h-full object-cover transform-gpu scale-100 group-hover:scale-110 transition-transform duration-500 ease-out"
                  />
                </div>

                {/* Overlapping Bottom Label Strip + Arrow Box */}
                <div className="-mt-7 mx-4 sm:mx-5 relative z-10 flex items-center justify-between gap-2">
                  <Link
                    to={`/ship?service=${encodeURIComponent(
                      service.serviceType,
                    )}`}
                    className="flex-1 bg-white rounded-md shadow-md border border-slate-100 px-4 py-3.5 flex items-center gap-3 hover:border-purple-200 transition"
                  >
                    <IconComponent className="w-5 h-5 text-[#FF6600] shrink-0" />
                    <span className="text-sm sm:text-base font-bold text-[#4D148C]">
                      {service.title}
                    </span>
                  </Link>

                  <Link
                    to={`/ship?service=${encodeURIComponent(
                      service.serviceType,
                    )}`}
                    aria-label={`Ship with ${service.title}`}
                    className="w-11 h-11 rounded-md bg-[#4D148C] hover:bg-[#FF6600] text-white flex items-center justify-center shadow-md transition shrink-0"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Centered CTA Button */}
        <div className="pt-2">
          <Link
            to="/ship"
            className="inline-flex items-center justify-center bg-[#FF6600] hover:bg-[#e65c00] text-white font-semibold text-sm px-7 py-3.5 rounded-md shadow-sm transition"
          >
            View All Services
          </Link>
        </div>
      </div>
    </section>
  );
}
