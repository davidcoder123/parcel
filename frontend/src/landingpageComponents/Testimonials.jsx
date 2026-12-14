import React, { useEffect, useState } from "react";
import { Quote } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "Chinedu Okafor",
    profession: "Electronics Exporter, Lagos",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80",
    quote:
      "SwiftEx cut our Lagos-to-Abuja priority delivery time in half. Every hub scan updates immediately and our customers love the live tracking link.",
  },
  {
    name: "Amina Yusuf",
    profession: "Operations Lead, Abuja",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
    quote:
      "Transparent weight and length billing with instant printable receipts made our weekly commercial dispatches effortless across all regional hubs.",
  },
  {
    name: "Emeka Nwosu",
    profession: "Apparel Manufacturer, Aba",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    quote:
      "From bulk garment cartons to urgent sample shipments, their cargo team handles every consignment carefully and delivers right on schedule.",
  },
  {
    name: "Grace Adeyemi",
    profession: "Supply Chain Manager, Port Harcourt",
    avatar:
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80",
    quote:
      "Being able to quote in USD, EUR, or GBP and track international air freight in one clean dashboard has transformed how we manage client orders.",
  },
];

export default function Testimonial() {
  const [activeIndex, setActiveIndex] = useState(1);
  const [isPaused, setIsPaused] = useState(false);

  const total = TESTIMONIALS.length;

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4500);

    return () => clearInterval(timer);
  }, [isPaused, total]);

  // Display 3 cards at a time on desktop with the active slide centered
  const prevIndex = (activeIndex - 1 + total) % total;
  const nextIndex = (activeIndex + 1) % total;

  const visibleSlides = [
    { item: TESTIMONIALS[prevIndex], index: prevIndex, isCenter: false },
    { item: TESTIMONIALS[activeIndex], index: activeIndex, isCenter: true },
    { item: TESTIMONIALS[nextIndex], index: nextIndex, isCenter: false },
  ];

  return (
    <section
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full bg-white py-16 sm:py-24 px-4 sm:px-6"
    >
      <div className="max-w-6xl mx-auto flex flex-col items-center gap-12">
        {/* Centered Header */}
        <div className="text-center flex flex-col items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#FF6600]">
            Testimonial
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#4D148C]">
            Our Clients Say!
          </h2>
        </div>

        {/* 3-Card Carousel Track (Flexbox) */}
        <div className="w-full flex flex-col lg:flex-row items-stretch gap-6">
          {visibleSlides.map(({ item, index, isCenter }) => (
            <div
              key={`${item.name}-${index}`}
              onClick={() => setActiveIndex(index)}
              className={`${
                isCenter ? "flex" : "hidden lg:flex"
              } flex-1 relative rounded-md p-7 sm:p-8 flex-col gap-5 transition-all duration-300 cursor-pointer ${
                isCenter
                  ? "bg-white shadow-[0_12px_36px_rgba(15,23,42,0.08)] border border-slate-100 scale-[1.01]"
                  : "bg-white/70 border border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              {/* Faint Oversized Quote Mark Top-Right */}
              <Quote
                aria-hidden="true"
                className="w-10 h-10 text-slate-100 fill-slate-100 absolute top-5 right-6 pointer-events-none"
              />

              {/* Client Avatar + Meta */}
              <div className="flex items-center gap-4 pr-10">
                <img
                  src={item.avatar}
                  alt={item.name}
                  className="w-14 h-14 rounded object-cover shrink-0 border border-slate-100"
                />
                <div className="flex flex-col">
                  <h3 className="text-base font-bold text-[#4D148C]">
                    {item.name}
                  </h3>
                  <span className="text-xs text-slate-500">
                    {item.profession}
                  </span>
                </div>
              </div>

              {/* Quote Copy */}
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.quote}
              </p>
            </div>
          ))}
        </div>

        {/* 4 Dot Indicators */}
        <div
          role="tablist"
          aria-label="Testimonial slides"
          className="flex items-center justify-center gap-2.5 pt-1"
        >
          {TESTIMONIALS.map((t, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={t.name}
                type="button"
                aria-label={`Show testimonial ${idx + 1} of ${total}`}
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`rounded-full transition-all cursor-pointer flex items-center justify-center ${
                  isSelected
                    ? "w-5 h-5 border-2 border-[#FF6600] bg-white"
                    : "w-2.5 h-2.5 bg-[#FF6600]/45 hover:bg-[#FF6600]"
                }`}
              >
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-[#FF6600]" />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
