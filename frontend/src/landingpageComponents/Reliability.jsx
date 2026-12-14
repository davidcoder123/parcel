import React from "react";
import { BadgeDollarSign, Clock, MonitorCheck } from "lucide-react";

const RELIABILITY_IMAGE =
  "https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=1000&q=80";

const PILLARS = [
  {
    title: "Cost optimisation",
    icon: BadgeDollarSign,
  },
  {
    title: "Reduced transit time",
    icon: Clock,
  },
  {
    title: "Real time monitoring",
    icon: MonitorCheck,
  },
];

export default function Reliability() {
  return (
    <section className="w-full bg-[#F8F9FA] py-16 md:py-50 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-10 lg:gap-14">
        {/* Left Column: Multimodal Freight Image */}
        <div className="w-full lg:w-[48%] rounded-xl overflow-hidden shadow-md border border-slate-100">
          <img
            src={RELIABILITY_IMAGE}
            alt="Cargo plane, port cranes, containers, and freight trucks in coordinated logistics"
            className="w-full h-72 sm:h-96 object-cover block"
          />
        </div>

        {/* Right Column: Headline, Copy & 3 Reliability Pillars */}
        <div className="w-full lg:w-[52%] flex flex-col items-start gap-6">
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-[1.15] text-[#4D148C]">
            SwiftEx providing a{" "}
            <span className="text-[#FF6600]">reliable services</span>
          </h2>

          <p className="text-sm md:text-[1.1em] text-slate-900 leading-relaxed max-w-xl">
            We combine weight-and-length rate transparency, streamlined hub
            routing, and live checkpoint updates so every consignment reaches
            its destination on schedule.
          </p>

          {/* 3 Pillars Row (Flexbox) */}
          <div className="w-full pt-2 flex flex-col sm:flex-row gap-6 sm:gap-8">
            {PILLARS.map((pillar) => {
              const IconComponent = pillar.icon;

              return (
                <div
                  key={pillar.title}
                  className="flex-1 flex flex-col items-start gap-2.5"
                >
                  <IconComponent className="w-7 h-7 text-[#FF6600] stroke-[1.75]" />
                  <span className="text-sm md:text-[1em] font-bold text-[#4D148C] leading-snug">
                    {pillar.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
