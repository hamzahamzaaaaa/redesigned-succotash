import { useState, useRef } from "react";
import { QUALITY_LEVELS } from "../data/surahs";

interface PlayerControlsProps {
  playerState: string;
  volume: number;
  playbackRate: number;
  quality: string;
  onTogglePlay: () => void;
  onSkip: (s: number) => void;
  onVolumeChange: (v: number) => void;
  onRateChange: (r: number) => void;
  onQualityChange: (q: string) => void;
}

const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function PlayerControls({
  playerState,
  volume,
  playbackRate,
  quality,
  onTogglePlay,
  onSkip,
  onVolumeChange,
  onRateChange,
  onQualityChange,
}: PlayerControlsProps) {
  const [showRates, setShowRates] = useState(false);
  const [showQuality, setShowQuality] = useState(false);
  const [showVolume, setShowVolume] = useState(false);
  const isPlaying = playerState === "playing";
  const isBuffering = playerState === "buffering";
  const rateRef = useRef<HTMLDivElement>(null);
  const qualRef = useRef<HTMLDivElement>(null);
  const volRef = useRef<HTMLDivElement>(null);

  const currentQuality = QUALITY_LEVELS.find(q => q.value === quality) || QUALITY_LEVELS[1];

  return (
    <div className="flex flex-col gap-3">
      {/* Main controls row */}
      <div className="flex items-center justify-center gap-4">
        {/* Skip back */}
        <button
          className="no-tap-highlight flex flex-col items-center gap-0.5 group"
          onClick={() => onSkip(-5)}
        >
          <div className="w-10 h-10 rounded-full flex items-center justify-center glass group-active:scale-90 transition-transform"
            style={{ border: "1px solid rgba(46,232,160,0.2)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z" fill="#2ee8a0"/>
              <text x="12" y="15" textAnchor="middle" fontSize="7" fill="#2ee8a0" fontWeight="bold">5</text>
            </svg>
          </div>
          <span style={{ fontSize: 9, color: "rgba(160,240,200,0.6)" }}>5 ثوانٍ</span>
        </button>

        {/* Play/Pause */}
        <button
          className="no-tap-highlight group"
          onClick={onTogglePlay}
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center glow-green group-active:scale-90 transition-transform relative"
            style={{
              background: "linear-gradient(135deg, #2ee8a0, #38bdf8)",
            }}
          >
            {/* Pulse ring when playing */}
            {isPlaying && (
              <div className="absolute inset-0 rounded-full pulse-ring"
                style={{ border: "2px solid rgba(46,232,160,0.5)" }} />
            )}
            {isBuffering ? (
              <svg className="animate-spin" width="28" height="28" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="10" stroke="rgba(2,13,10,0.3)" strokeWidth="3"/>
                <path d="M12 2a10 10 0 0 1 10 10" stroke="#020d0a" strokeWidth="3" strokeLinecap="round"/>
              </svg>
            ) : isPlaying ? (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#020d0a">
                <rect x="6" y="4" width="4" height="16" rx="1"/>
                <rect x="14" y="4" width="4" height="16" rx="1"/>
              </svg>
            ) : (
              <svg width="28" height="28" viewBox="0 0 24 24" fill="#020d0a">
                <path d="M8 5v14l11-7z"/>
              </svg>
            )}
          </div>
        </button>

        {/* Skip forward */}
        <button
          className="no-tap-highlight flex flex-col items-center gap-0.5 group"
          onClick={() => onSkip(5)}
        >
          <div className="w-10 h-10 rounded-full flex items-center justify-center glass group-active:scale-90 transition-transform"
            style={{ border: "1px solid rgba(46,232,160,0.2)" }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 5V1l5 5-5 5V7c-3.31 0-6 2.69-6 6s2.69 6 6 6 6-2.69 6-6h2c0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8z" fill="#2ee8a0"/>
              <text x="12" y="15" textAnchor="middle" fontSize="7" fill="#2ee8a0" fontWeight="bold">5</text>
            </svg>
          </div>
          <span style={{ fontSize: 9, color: "rgba(160,240,200,0.6)" }}>5 ثوانٍ</span>
        </button>
      </div>

      {/* Secondary controls */}
      <div className="flex items-center justify-between px-2">
        {/* Volume */}
        <div className="relative" ref={volRef}>
          <button
            className="no-tap-highlight flex flex-col items-center gap-0.5 group"
            onClick={() => { setShowVolume(v => !v); setShowRates(false); setShowQuality(false); }}
          >
            <div className="w-9 h-9 rounded-full flex items-center justify-center glass group-active:scale-90 transition-transform"
              style={{ border: "1px solid rgba(46,232,160,0.15)" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill={volume === 0 ? "#ef4444" : "#38bdf8"}>
                {volume === 0 ? (
                  <path d="M16.5 12A4.5 4.5 0 0 0 14 7.97v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
                ) : volume < 50 ? (
                  <path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z"/>
                ) : (
                  <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 7.97v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
                )}
              </svg>
            </div>
            <span style={{ fontSize: 9, color: "rgba(160,240,200,0.6)" }}>{volume}%</span>
          </button>

          {showVolume && (
            <div className="absolute bottom-14 right-0 glass-strong rounded-xl p-3 z-50 fade-in"
              style={{ width: 160, border: "1px solid rgba(46,232,160,0.2)" }}>
              <div className="text-center text-xs mb-2" style={{ color: "#2ee8a0" }}>الصوت {volume}%</div>
              <div className="flex items-center gap-2">
                <button onClick={() => onVolumeChange(Math.max(0, volume - 10))}
                  className="text-xs px-2 py-1 rounded" style={{ background: "rgba(46,232,160,0.1)", color: "#2ee8a0" }}>-</button>
                <input type="range" min={0} max={100} value={volume}
                  onChange={e => onVolumeChange(Number(e.target.value))} className="flex-1" />
                <button onClick={() => onVolumeChange(Math.min(100, volume + 10))}
                  className="text-xs px-2 py-1 rounded" style={{ background: "rgba(46,232,160,0.1)", color: "#2ee8a0" }}>+</button>
              </div>
            </div>
          )}
        </div>

        {/* Speed */}
        <div className="relative" ref={rateRef}>
          <button
            className="no-tap-highlight flex flex-col items-center gap-0.5 group"
            onClick={() => { setShowRates(v => !v); setShowQuality(false); setShowVolume(false); }}
          >
            <div className="w-9 h-9 rounded-full flex items-center justify-center glass group-active:scale-90 transition-transform"
              style={{ border: playbackRate !== 1 ? "1px solid rgba(46,232,160,0.5)" : "1px solid rgba(46,232,160,0.15)" }}>
              <span style={{ fontSize: 11, fontWeight: "bold", color: playbackRate !== 1 ? "#2ee8a0" : "#38bdf8" }}>
                {playbackRate}x
              </span>
            </div>
            <span style={{ fontSize: 9, color: "rgba(160,240,200,0.6)" }}>السرعة</span>
          </button>

          {showRates && (
            <div className="absolute bottom-14 left-1/2 -translate-x-1/2 glass-strong rounded-xl overflow-hidden z-50 fade-in"
              style={{ border: "1px solid rgba(46,232,160,0.2)", minWidth: 100 }}>
              {RATES.map(r => (
                <button
                  key={r}
                  className="w-full px-4 py-2 text-sm text-right transition-colors"
                  style={{
                    background: r === playbackRate ? "rgba(46,232,160,0.2)" : "transparent",
                    color: r === playbackRate ? "#2ee8a0" : "rgba(160,240,200,0.8)",
                  }}
                  onClick={() => { onRateChange(r); setShowRates(false); }}
                >
                  {r}x {r === 1 ? "(عادي)" : ""}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Quality */}
        <div className="relative" ref={qualRef}>
          <button
            className="no-tap-highlight flex flex-col items-center gap-0.5 group"
            onClick={() => { setShowQuality(v => !v); setShowRates(false); setShowVolume(false); }}
          >
            <div className="w-9 h-9 rounded-full flex items-center justify-center glass group-active:scale-90 transition-transform"
              style={{ border: "1px solid rgba(56,189,248,0.25)" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#38bdf8">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
              </svg>
            </div>
            <span style={{ fontSize: 9, color: "rgba(160,240,200,0.6)" }}>الجودة</span>
          </button>

          {showQuality && (
            <div className="absolute bottom-14 left-0 glass-strong rounded-xl overflow-hidden z-50 fade-in"
              style={{ border: "1px solid rgba(46,232,160,0.2)", minWidth: 160, right: 0, left: "auto" }}>
              <div className="px-3 py-2 text-xs" style={{ color: "rgba(160,240,200,0.5)", borderBottom: "1px solid rgba(46,232,160,0.1)" }}>
                جودة الصوت
              </div>
              {QUALITY_LEVELS.map(q => (
                <button
                  key={q.value}
                  className="w-full px-3 py-2 text-right transition-colors"
                  style={{
                    background: q.value === quality ? "rgba(46,232,160,0.15)" : "transparent",
                  }}
                  onClick={() => { onQualityChange(q.value); setShowQuality(false); }}
                >
                  <div className="text-sm" style={{ color: q.value === quality ? "#2ee8a0" : "rgba(160,240,200,0.8)" }}>
                    {q.label}
                  </div>
                  <div className="text-xs" style={{ color: "rgba(160,240,200,0.4)" }}>
                    {q.labelEn}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
