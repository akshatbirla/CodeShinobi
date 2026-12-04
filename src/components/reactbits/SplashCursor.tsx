import { useEffect, useRef } from 'react';

interface SplashCursorProps {
  disabled?: boolean;
}

interface TrailPoint {
  x: number;
  y: number;
  life: number;
}

export function SplashCursor({ disabled = false }: SplashCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (disabled) return;
    const isDesktopPointer = window.matchMedia('(pointer: fine)').matches && window.innerWidth >= 768;
    if (!isDesktopPointer) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const points: TrailPoint[] = [];
    let rafId = 0;

    const onResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const onMove = (e: MouseEvent) => {
      points.push({ x: e.clientX, y: e.clientY, life: 1 });
      if (points.length > 26) points.shift();
    };

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = points.length - 1; i >= 0; i--) {
        const p = points[i];
        p.life -= 0.045;
        if (p.life <= 0) {
          points.splice(i, 1);
          continue;
        }
        const radius = 5 * p.life;
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, radius * 2.4);
        grad.addColorStop(0, `rgba(239, 68, 68, ${0.28 * p.life})`);
        grad.addColorStop(0.5, `rgba(212, 175, 55, ${0.12 * p.life})`);
        grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius * 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(render);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40 hidden md:block"
    />
  );
}
