const COLORS = ['var(--primary)', 'var(--mint-fg)', 'var(--lilac-fg)', 'var(--sky-fg)', 'var(--rose-fg)', 'var(--butter-fg)']
const PIECES = 28

/** Falling paper pieces made only with CSS. Hidden when the user prefers less motion. */
export function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: PIECES }, (_, i) => (
        <i key={i} style={{
          left: `${(i * 37) % 100}%`,
          background: COLORS[i % COLORS.length],
          animationDelay: `${(i % 7) * 0.12}s`,
          animationDuration: `${2.2 + (i % 5) * 0.3}s`,
          transform: `rotate(${i * 25}deg)`,
        }} />
      ))}
    </div>
  )
}
