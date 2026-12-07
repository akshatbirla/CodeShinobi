import type { GymMuscleGroup } from '../../data/gymData';

interface MuscleIconProps {
  muscle: GymMuscleGroup;
  className?: string;
}

export function MuscleIcon({ muscle, className = 'h-5 w-5 text-amber-400' }: MuscleIconProps) {
  switch (muscle) {
    case 'Chest':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M4 7c2.5-1.5 5-1.5 8 0c3-1.5 5.5-1.5 8 0" />
          <path d="M4 7l1.5 8.5c1.8 1.5 4.2 2 6.5 1.5c2.3.5 4.7 0 6.5-1.5L20 7" />
          <path d="M12 7v10" />
        </svg>
      );
    case 'Back':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M5 6l7-2l7 2l-2.5 9.5L12 20l-4.5-4.5L5 6z" />
          <path d="M12 4v16" />
          <path d="M7.5 10.5L12 13l4.5-2.5" />
        </svg>
      );
    case 'Shoulders':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <circle cx="12" cy="6" r="2.2" />
          <path d="M4 13c0-3 2.5-4.5 5-4.5h6c2.5 0 5 1.5 5 4.5" />
          <path d="M4 13v5M20 13v5M8.5 8.5v9.5M15.5 8.5v9.5" />
        </svg>
      );
    case 'Biceps':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M6 18h9.5a3.5 3.5 0 0 0 2.5-6c-1.2-1.2-3.2-1-4.5 0c-1-2.8-4.5-3.2-6-.8L5 15l1 3z" />
          <path d="M14.5 7l2-2.5l2.5 1.5l-1.5 2.5" />
        </svg>
      );
    case 'Triceps':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M7 5l4 10l4 4" />
          <path d="M11 6c2.8.8 4.2 3.2 3.2 6.2l-1.2 3" />
          <path d="M16.5 15.5l2.5 3" />
        </svg>
      );
    case 'Legs':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M7 4h4l-.5 7.5l2 8.5H9.5l-1.5-7l-1 7H4.5l1.5-8.5L7 4z" />
          <path d="M13 4h4l1 7.5l1.5 8.5h-2.5l-1-7l-1.5 7H12l1-8.5V4z" />
        </svg>
      );
    case 'Core':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <rect x="7" y="4" width="10" height="16" rx="3" />
          <path d="M12 4v16M7 9.5h10M7 14.5h10" />
        </svg>
      );
    case 'APT':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className={className}>
          <path d="M12 3v4c0 2-2 3-2 5s2 3 2 5v4" />
          <path d="M7 13.5c1.8 1.5 8.2 1.5 10 0" />
          <circle cx="12" cy="3" r="1" fill="currentColor" />
        </svg>
      );
  }
}
