import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

export default function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 300);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label="Scroll back to top"
      title="Back to top"
      className="no-print fixed bottom-6 right-6 z-40 w-11 h-11 rounded bg-[#FF6600] hover:bg-[#e65c00] text-white shadow-lg flex items-center justify-center transition-transform hover:-translate-y-0.5 cursor-pointer"
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}