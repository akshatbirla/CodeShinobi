import { useRef, useState, type ReactNode } from 'react';

interface MagnetProps {
  children: ReactNode;
  strength?: number;
  disabled?: boolean;
  className?: string;
}

export function Magnet({
  children,
  strength = 0.28,
  disabled = false,
  className = '',
}: MagnetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (clientX: number, clientY: number) => {
    if (disabled || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = Math.max(-14, Math.min(14, (clientX - cx) * strength));
    const dy = Math.max(-14, Math.min(14, (clientY - cy) * strength));
    setOffset({ x: dx, y: dy });
  };

  return (
    <div
      ref={ref}
      className={`inline-block transition-transform duration-200 ease-out ${className}`}
      style={{ transform: `translate3d(${offset.x}px, ${offset.y}px, 0)` }}
      onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
      onMouseLeave={() => setOffset({ x: 0, y: 0 })}
    >
      {children}
    </div>
  );
}
