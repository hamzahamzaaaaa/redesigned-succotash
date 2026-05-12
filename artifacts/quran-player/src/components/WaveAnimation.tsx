interface WaveAnimationProps {
  isPlaying: boolean;
  size?: "sm" | "md" | "lg";
  color?: string;
}

export function WaveAnimation({ isPlaying, size = "md", color = "#2ee8a0" }: WaveAnimationProps) {
  const heights = {
    sm: { min: 4, max: 16 },
    md: { min: 6, max: 32 },
    lg: { min: 8, max: 48 },
  };
  const h = heights[size];
  const bars = 7;

  if (!isPlaying) {
    return (
      <div className="flex items-center gap-[2px]" style={{ height: h.max }}>
        {Array.from({ length: bars }).map((_, i) => (
          <div
            key={i}
            style={{
              width: size === "sm" ? 2 : 3,
              height: h.min + ((i % 3) * 4),
              background: color,
              borderRadius: 2,
              opacity: 0.4,
            }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-[2px]" style={{ height: h.max }}>
      {Array.from({ length: bars }).map((_, i) => (
        <div
          key={i}
          className={`wave-bar-${i + 1}`}
          style={{
            width: size === "sm" ? 2 : 3,
            background: `linear-gradient(to top, ${color}, #38bdf8)`,
            borderRadius: 2,
            minHeight: h.min,
            maxHeight: h.max,
          }}
        />
      ))}
    </div>
  );
}
