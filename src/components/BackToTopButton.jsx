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

  // Outer circular scroll-progress ring geometry (52x52 viewBox)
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
      {/* Live Circular Scroll-Progress Ring (Sunset Amber-Orange Gradient) */}
      <svg
        viewBox="0 0 52 52"
        className="absolute inset-0 w-full h-full -rotate-90 drop-shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="scrollRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
        </defs>
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke="rgba(245, 158, 11, 0.25)"
          strokeWidth="2.75"
        />
        <circle
          cx="26"
          cy="26"
          r={radius}
          fill="none"
          stroke="url(#scrollRingGrad)"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="transition-[stroke-dashoffset] duration-150 ease-out"
        />
      </svg>

      {/* Inner Solid Midnight-Sapphire -> Ocean-Teal Circle */}
      <span className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#0D2B52] via-[#104273] to-[#0D6E72] group-hover:from-[#091E3A] group-hover:to-[#0A5559] text-white shadow-[0_10px_24px_-4px_rgba(11,31,58,0.45)] flex items-center justify-center transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
        <ChevronUp className="w-5 h-5 stroke-[2.5] text-amber-300 group-hover:-translate-y-0.5 transition-transform" />
      </span>
    </button>
  );
}
