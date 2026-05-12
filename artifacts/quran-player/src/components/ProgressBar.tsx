import { useRef, useState, useCallback } from "react";

interface ProgressBarProps {
  currentTime: number;
  duration: number;
  onSeek: (seconds: number) => void;
}

function formatTime(seconds: number): string {
  if (!seconds || isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function ProgressBar({ currentTime, duration, onSeek }: ProgressBarProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState(0);

  const getTimeFromEvent = useCallback((clientX: number): number => {
    if (!trackRef.current || !duration) return 0;
    const rect = trackRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * duration;
  }, [duration]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    setIsDragging(true);
    const t = getTimeFromEvent(e.clientX);
    onSeek(t);

    const handleMove = (ev: MouseEvent) => {
      const t2 = getTimeFromEvent(ev.clientX);
      onSeek(t2);
    };
    const handleUp = () => {
      setIsDragging(false);
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("mouseup", handleUp);
    };
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("mouseup", handleUp);
  }, [getTimeFromEvent, onSeek]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setIsDragging(true);
    const t = getTimeFromEvent(e.touches[0].clientX);
    onSeek(t);

    const handleMove = (ev: TouchEvent) => {
      const t2 = getTimeFromEvent(ev.touches[0].clientX);
      onSeek(t2);
      if (!trackRef.current) return;
      const rect = trackRef.current.getBoundingClientRect();
      const x = ev.touches[0].clientX - rect.left;
      setHoverX(x);
      setHoverTime(t2);
    };
    const handleEnd = () => {
      setIsDragging(false);
      setHoverTime(null);
      window.removeEventListener("touchmove", handleMove);
      window.removeEventListener("touchend", handleEnd);
    };
    window.addEventListener("touchmove", handleMove);
    window.addEventListener("touchend", handleEnd);
  }, [getTimeFromEvent, onSeek]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    setHoverX(x);
    setHoverTime(getTimeFromEvent(e.clientX));
  }, [getTimeFromEvent]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="w-full px-1">
      {/* Time labels */}
      <div className="flex justify-between text-xs mb-1" style={{ color: "rgba(160,240,200,0.7)" }}>
        <span>{formatTime(currentTime)}</span>
        <span className="text-red-400 font-semibold">
          -{formatTime(Math.max(0, duration - currentTime))}
        </span>
        <span>{formatTime(duration)}</span>
      </div>

      {/* Track */}
      <div
        ref={trackRef}
        className="progress-track group relative cursor-pointer"
        style={{ height: 6 }}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverTime(null)}
      >
        {/* Background */}
        <div
          className="absolute inset-0 rounded-full"
          style={{ background: "rgba(50,200,150,0.2)" }}
        />
        {/* Fill */}
        <div
          className="absolute top-0 left-0 h-full rounded-full"
          style={{
            width: `${progress}%`,
            background: "linear-gradient(90deg, #2ee8a0, #38bdf8)",
            transition: isDragging ? "none" : "width 0.5s linear",
          }}
        />
        {/* Thumb */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full"
          style={{
            left: `${progress}%`,
            transform: "translate(-50%, -50%)",
            background: "#2ee8a0",
            boxShadow: "0 0 8px rgba(46,232,160,0.7)",
            transition: isDragging ? "none" : "left 0.5s linear",
          }}
        />
        {/* Hover time tooltip */}
        {hoverTime !== null && (
          <div
            className="absolute -top-8 px-2 py-0.5 rounded text-xs font-bold pointer-events-none"
            style={{
              left: hoverX,
              transform: "translateX(-50%)",
              background: "rgba(5,30,25,0.95)",
              border: "1px solid rgba(46,232,160,0.4)",
              color: "#2ee8a0",
              zIndex: 10,
              whiteSpace: "nowrap",
            }}
          >
            {formatTime(hoverTime)}
          </div>
        )}
      </div>
    </div>
  );
}

export { formatTime };
