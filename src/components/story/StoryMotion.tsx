'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';

interface StoryRevealProps {
  children: ReactNode;
  delayMs?: number;
  className?: string;
}

export function StoryReveal({ children, delayMs = 0, className = '' }: StoryRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      const frame = requestAnimationFrame(() => setVisible(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${
        visible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-[0.98]'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function ScrollProgressBar() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(1, Math.max(0, window.scrollY / scrollable)));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[3px] bg-transparent pointer-events-none"
    >
      <div
        className="h-full bg-gradient-to-r from-primary via-primary/80 to-warning-foreground origin-left transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

const BUBBLE_SPECS = [
  { left: '4%', bottom: '-8%', size: 88, dur: '15s', delay: '-2s', tone: 'bg-primary/14 border-primary/20', alt: false },
  { left: '14%', bottom: '-12%', size: 46, dur: '12s', delay: '-6s', tone: 'bg-amber-300/28 border-amber-300/35', alt: true },
  { left: '26%', bottom: '-10%', size: 112, dur: '19s', delay: '-10s', tone: 'bg-primary/10 border-primary/15', alt: false },
  { left: '40%', bottom: '-14%', size: 58, dur: '14s', delay: '-4s', tone: 'bg-emerald-300/22 border-emerald-300/30', alt: true },
  { left: '53%', bottom: '-8%', size: 74, dur: '17s', delay: '-12s', tone: 'bg-primary/12 border-primary/18', alt: false },
  { left: '66%', bottom: '-12%', size: 124, dur: '21s', delay: '-8s', tone: 'bg-amber-200/26 border-amber-300/30', alt: true },
  { left: '78%', bottom: '-10%', size: 54, dur: '13s', delay: '-3s', tone: 'bg-primary/16 border-primary/25', alt: false },
  { left: '88%', bottom: '-14%', size: 96, dur: '18s', delay: '-14s', tone: 'bg-sky-200/26 border-sky-300/30', alt: true },
  { left: '94%', bottom: '-6%', size: 42, dur: '11s', delay: '-5s', tone: 'bg-primary/14 border-primary/20', alt: false },
] as const;

export function FloatingBubbles() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {BUBBLE_SPECS.map((b, idx) => (
        <span
          key={idx}
          className={`story-bubble absolute border ${b.tone} ${b.alt ? 'anim-bubble-alt' : 'anim-bubble'}`}
          style={
            {
              left: b.left,
              bottom: b.bottom,
              width: `${b.size}px`,
              height: `${b.size}px`,
              '--bubble-dur': b.dur,
              '--bubble-delay': b.delay,
            } as CSSProperties
          }
        >
          <span className="absolute top-[18%] left-[22%] w-[28%] h-[18%] rounded-full bg-white/70 blur-[1px] -rotate-25" />
        </span>
      ))}
    </div>
  );
}
