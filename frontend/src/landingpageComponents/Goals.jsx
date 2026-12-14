import React, { useEffect, useRef, useState } from "react";
import { FileCheck2, Smile, Building2, Trophy } from "lucide-react";

const GOALS = [
  {
    target: 985,
    suffix: "+",
    label: "Projects Completed",
    icon: FileCheck2,
  },
  {
    target: 869,
    suffix: "+",
    label: "Happy Clients",
    icon: Smile,
  },
  {
    target: 49,
    suffix: "+",
    label: "Worldwide Office",
    icon: Building2,
  },
  {
    target: 300,
    suffix: "+",
    label: "Awards Win",
    icon: Trophy,
  },
];

function AnimatedCounter({ target, suffix = "", start, duration = 1600 }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!start) return;

    let animationFrameId;
    const startTime = performance.now();

    const step = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic curve so the counter decelerates smoothly near the target
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [start, target, duration]);

  return (
    <span>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function Goal() {
  const sectionRef = useRef(null);
  const [hasEnteredView, setHasEnteredView] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry.isIntersecting) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full bg-[#F8F9FA] py-16 sm:py-24 px-4 sm:px-6"
    >
      <div className="max-w-6xl mx-auto flex flex-col items-center gap-12">
        {/* Centered Heading */}
        <div className="max-w-xl text-center flex flex-col items-center gap-3">
          <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-[#4D148C]">
            Our goals <span className="text-[#FF6600]">in numbers</span>
          </h2>
          <p className="text-sm sm:text-[15px] text-slate-600 leading-relaxed">
            Measurable delivery milestones across regional dispatch hubs, global
            transit lanes, and enterprise logistics partnerships.
          </p>
        </div>

        {/* 4 Metric Cards Row (Flexbox) */}
        <div className="w-full flex flex-wrap lg:flex-nowrap gap-6">
          {GOALS.map((goal) => {
            const IconComponent = goal.icon;

            return (
              <div
                key={goal.label}
                className="w-full sm:w-[calc(50%-0.75rem)] lg:w-1/4 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition px-6 py-10 flex flex-col items-center text-center gap-3"
              >
                <div className="w-12 h-12 rounded-lg bg-orange-50 text-[#FF6600] flex items-center justify-center mb-1">
                  <IconComponent className="w-7 h-7 stroke-[1.75]" />
                </div>

                <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#4D148C] tabular-nums">
                  <AnimatedCounter
                    target={goal.target}
                    suffix={goal.suffix}
                    start={hasEnteredView}
                  />
                </div>

                <span className="text-xs sm:text-sm font-medium text-slate-500">
                  {goal.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
