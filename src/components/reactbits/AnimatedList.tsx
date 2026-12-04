import type { ReactNode } from 'react';

interface AnimatedListProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  keyExtractor: (item: T, index: number) => string;
  className?: string;
  reduceMotion?: boolean;
}

export function AnimatedList<T>({
  items,
  renderItem,
  keyExtractor,
  className = '',
  reduceMotion = false,
}: AnimatedListProps<T>) {
  return (
    <div className={className}>
      {items.map((item, idx) => {
        const delayMs = reduceMotion ? 0 : Math.min(idx, 20) * 50;
        return (
          <div
            key={keyExtractor(item, idx)}
            style={
              reduceMotion
                ? undefined
                : {
                    opacity: 0,
                    animation: `slideUpItem 0.28s ease-out ${delayMs}ms forwards`,
                  }
            }
          >
            {renderItem(item, idx)}
          </div>
        );
      })}
    </div>
  );
}
