import React, { useState, useEffect } from 'react';
import { ChevronUp } from 'lucide-react';

export default function BackToTopButton({ lang }) {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

      setScrollProgress(progress);
      setIsVisible(scrollTop > 220);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Outer progress ring geometry (52x52 viewBox)
  const radius = 23;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - scrollProgress);

  const label = lang === 'bn' ? 'উপরে ফিরে যান' : 'Back to top';

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={label}
      title={label}
      className={`group relative w-[52px] h-[52px] rounded-full flex items-center justify-center transition-all duration-300 ${
        isVisible
          ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto'
          : 'opacity-0 translate-y-3 scale-90 pointer-events-none'
      }`}
    >
      {/* Live Scroll-Progress Ring (Sundarban Honey Gold) */}
      <svg
        viewBox="0 0 52 52"
        className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-sm"
        aria-hidden="true"
      >
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke="rgba(224, 145, 30, 0.22)"
          strokeWidth="2.75"
        />
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke="#E0911E"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-150 ease-out"
        />
      </svg>

      {/* Inner Solid Botanical Emerald Circle */}
      <span className="relative w-10 h-10 rounded-full bg-brand-900 group-hover:bg-brand-950 text-white shadow-float flex items-center justify-center transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
        <ChevronUp className="w-5 h-5 stroke-[2.5] text-honey-300 group-hover:-translate-y-0.5 transition-transform" />
      </span>
    </button>
  );
}
