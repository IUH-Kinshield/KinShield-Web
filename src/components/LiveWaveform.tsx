'use client';

import { useEffect, useRef } from 'react';

interface LiveWaveformProps {
  active: boolean;
  riskScore: number;
}

export function LiveWaveform({ active, riskScore }: LiveWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ active, riskScore });

  useEffect(() => {
    stateRef.current = { active, riskScore };
  }, [active, riskScore]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const theme = getComputedStyle(canvas);

    let rafId = 0;
    let phase = 0;

    const render = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.floor(rect.width * dpr));
      const targetH = Math.max(1, Math.floor(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = rect.width;
      const h = rect.height;
      ctx.clearRect(0, 0, w, h);

      const { active: isLive, riskScore: score } = stateRef.current;
      const stroke =
        score >= 75
          ? theme.getPropertyValue('--destructive').trim()
          : score >= 55
            ? theme.getPropertyValue('--warning-foreground').trim()
            : isLive
              ? theme.getPropertyValue('--primary').trim()
              : theme.getPropertyValue('--success-foreground').trim();

      // Subtle center baseline
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.strokeStyle = theme.getPropertyValue('--border').trim();
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;

      // Primary wave
      const amp = isLive ? 6 + (score / 100) * 12 : 2.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const norm = x / (w || 1);
        const envelope = Math.sin(norm * Math.PI);
        const y =
          h / 2 +
          Math.sin(x * 0.065 + phase) * amp * envelope * Math.cos(x * 0.022 - phase * 0.55);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Secondary harmonic wave
      ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const norm = x / (w || 1);
        const envelope = Math.sin(norm * Math.PI);
        const y = h / 2 + Math.sin(x * 0.045 - phase * 1.15) * (amp * 0.5) * envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = stroke;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;

      phase += isLive ? 0.13 : 0.03;
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return <canvas ref={canvasRef} className="w-full h-11 block" />;
}
