import type { ReactNode } from 'react';

interface GradientTextProps {
  children: ReactNode;
  className?: string;
}

export function GradientText({ children, className = '' }: GradientTextProps) {
  return (
    <span
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage:
          'linear-gradient(90deg, #ffffff 0%, #f5c542 38%, #ef4444 72%, #f5c542 100%)',
        backgroundSize: '200% auto',
        animation: 'shinyTextSweep 6s linear infinite',
      }}
    >
      {children}
    </span>
  );
}
