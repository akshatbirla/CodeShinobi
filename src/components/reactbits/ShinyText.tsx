import type { ReactNode } from 'react';

interface ShinyTextProps {
  children: ReactNode;
  className?: string;
}

export function ShinyText({ children, className = '' }: ShinyTextProps) {
  return (
    <span
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(110deg, #f5c542 20%, #fff7d6 45%, #d4af37 55%, #f5c542 80%)',
        backgroundSize: '200% auto',
        animation: 'shinyTextSweep 3.5s linear infinite',
      }}
    >
      {children}
    </span>
  );
}
