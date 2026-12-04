interface SplitTextProps {
  text: string;
  className?: string;
  reduceMotion?: boolean;
}

export function SplitText({ text, className = '', reduceMotion = false }: SplitTextProps) {
  return (
    <span className={`inline-flex flex-wrap justify-center ${className}`} aria-label={text}>
      {text.split('').map((char, idx) => (
        <span
          key={`${char}-${idx}`}
          className="inline-block"
          style={
            reduceMotion
              ? undefined
              : {
                  opacity: 0,
                  animation: `splitCharIn 0.35s cubic-bezier(0.22, 1, 0.36, 1) ${idx * 35}ms forwards`,
                }
          }
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </span>
  );
}
