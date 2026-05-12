import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { SURAHS, SHORT_SURAHS, LONG_SURAHS, RECITER, type Surah } from "./data/surahs";
import { useYouTubePlayer } from "./hooks/useYouTubePlayer";
import { WaveAnimation } from "./components/WaveAnimation";
import { ProgressBar, formatTime } from "./components/ProgressBar";
import { PlayerControls } from "./components/PlayerControls";

// ─── Types ───────────────────────────────────────────────────────────────────
type MainSection = "home" | "player" | "quran" | "favorites" | "selected";
type PlayerTab = "suggestions" | "suggested" | "short" | "long" | "selected";

// ─── Quran Page Image ─────────────────────────────────────────────────────────
const QURAN_IMG = "https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/The_Quran%2C_Dar_Al_Kotob_edition.jpg/400px-The_Quran%2C_Dar_Al_Kotob_edition.jpg";

// ─── Helpers ─────────────────────────────────────────────────────────────────
function getRelated(surah: Surah, all: Surah[]): Surah[] {
  return all
    .filter(s => s.id !== surah.id && (s.type === surah.type || s.isShort === surah.isShort))
    .slice(0, 12);
}

// ─── Surah Card ───────────────────────────────────────────────────────────────
function SurahCard({
  surah,
  isCurrent,
  isPlaying,
  onClick,
  visited,
  compact = false,
}: {
  surah: Surah;
  isCurrent: boolean;
  isPlaying: boolean;
  onClick: () => void;
  visited?: boolean;
  compact?: boolean;
}) {
  return (
    <button
      className={`w-full text-right no-tap-highlight glass-card rounded-xl transition-all ${compact ? "p-2" : "p-3"}`}
      style={{
        borderTop: visited ? "2px solid #ef4444" : isCurrent ? "2px solid #2ee8a0" : undefined,
        background: isCurrent ? "rgba(46,232,160,0.08)" : undefined,
      }}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        {/* Number */}
        <div className="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold"
          style={{ background: isCurrent ? "rgba(46,232,160,0.2)" : "rgba(56,189,248,0.1)", color: isCurrent ? "#2ee8a0" : "#38bdf8" }}>
          {surah.id}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`font-bold ${compact ? "text-sm" : "text-base"}`}
              style={{ color: isCurrent ? "#2ee8a0" : "rgba(220,255,240,0.95)" }}>
              {surah.name}
            </span>
            {isCurrent && <WaveAnimation isPlaying={isPlaying} size="sm" />}
          </div>
          {!compact && (
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs" style={{ color: "rgba(160,240,200,0.5)" }}>{surah.type}</span>
              {surah.verses > 0 && (
                <span className="text-xs" style={{ color: "rgba(160,240,200,0.4)" }}>• {surah.verses} آية</span>
              )}
              <span className="text-xs px-1.5 rounded-full"
                style={{ background: surah.isShort ? "rgba(56,189,248,0.1)" : "rgba(46,232,160,0.1)", color: surah.isShort ? "#38bdf8" : "#2ee8a0" }}>
                {surah.isShort ? "قصيرة" : "طويلة"}
              </span>
            </div>
          )}
        </div>

        {/* Play icon */}
        <div className="shrink-0">
          {isCurrent && isPlaying ? (
            <WaveAnimation isPlaying size="sm" />
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="rgba(160,240,200,0.3)">
              <path d="M8 5v14l11-7z"/>
            </svg>
          )}
        </div>
      </div>
    </button>
  );
}

// ─── Search Bar ───────────────────────────────────────────────────────────────
function SearchBar({
  value,
  onChange,
  results,
  onSelect,
}: {
  value: string;
  onChange: (v: string) => void;
  results: Surah[];
  onSelect: (s: Surah) => void;
}) {
  const [focused, setFocused] = useState(false);
  const showDropdown = focused && value.length > 0 && results.length > 0;

  return (
    <div className="relative w-full">
      <div className="flex items-center gap-2 px-3 py-2 rounded-xl"
        style={{ background: "rgba(10,40,35,0.7)", border: `1px solid ${focused ? "rgba(46,232,160,0.4)" : "rgba(46,232,160,0.15)"}` }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="rgba(46,232,160,0.5)">
          <path d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
        </svg>
        <input
          type="search"
          placeholder="ابحث عن سورة..."
          value={value}
          onChange={e => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          className="flex-1 bg-transparent text-sm outline-none"
          style={{ color: "rgba(220,255,240,0.9)", direction: "rtl" }}
        />
        {value && (
          <button onClick={() => onChange("")}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="rgba(160,240,200,0.5)">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>
        )}
      </div>
      {showDropdown && (
        <div className="absolute top-full mt-1 left-0 right-0 glass-strong rounded-xl overflow-hidden z-50 fade-in"
          style={{ border: "1px solid rgba(46,232,160,0.2)", maxHeight: 240, overflowY: "auto" }}>
          {results.map(s => (
            <button key={s.id} className="w-full text-right px-3 py-2 transition-colors flex items-center gap-2"
              style={{ borderBottom: "1px solid rgba(46,232,160,0.05)" }}
              onMouseDown={() => onSelect(s)}>
              <span className="text-xs w-6 text-center shrink-0"
                style={{ color: "#38bdf8" }}>{s.id}</span>
              <span className="text-sm" style={{ color: "rgba(220,255,240,0.9)" }}>{s.name}</span>
              <span className="text-xs mr-auto" style={{ color: "rgba(160,240,200,0.4)" }}>{s.verses > 0 ? `${s.verses} آية` : ""}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [mainSection, setMainSection] = useState<MainSection>("home");
  const [currentSurah, setCurrentSurah] = useState<Surah | null>(null);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [playerTab, setPlayerTab] = useState<PlayerTab>("suggestions");
  const [visitedTabs, setVisitedTabs] = useState<Set<PlayerTab>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSurah, setSelectedSurah] = useState<Surah | null>(null);
  const [autoPlay, setAutoPlay] = useState(true);
  const prevSectionRef = useRef<MainSection>("home");

  const handleEnded = useCallback(() => {
    if (autoPlay && currentSurah) {
      const idx = SURAHS.findIndex(s => s.id === currentSurah.id);
      const next = SURAHS[(idx + 1) % SURAHS.length];
      if (next) loadSurah(next);
    }
  }, [autoPlay, currentSurah]);

  const {
    containerRef,
    playerState,
    currentTime,
    duration,
    volume,
    playbackRate,
    quality,
    isReady,
    loadVideo,
    togglePlay,
    seekTo,
    skip,
    setVolume,
    setPlaybackRate,
    setQuality,
  } = useYouTubePlayer({ onEnded: handleEnded });

  const isPlaying = playerState === "playing";

  const loadSurah = useCallback((surah: Surah) => {
    setCurrentSurah(surah);
    loadVideo(surah.videoId);
    setMainSection("player");
    setPlayerTab("suggestions");
  }, [loadVideo]);

  const handleSurahClick = useCallback((surah: Surah, fromHome = false) => {
    if (fromHome) {
      setSelectedSurah(surah);
    }
    loadSurah(surah);
  }, [loadSurah]);

  const handlePlayerTabClick = (tab: PlayerTab) => {
    setPlayerTab(tab);
    setVisitedTabs(prev => new Set(prev).add(tab));
  };

  const toggleFavorite = (id: number) => {
    setFavorites(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]);
  };

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.trim();
    return SURAHS.filter(s => s.name.includes(q) || s.description.includes(q)).slice(0, 8);
  }, [searchQuery]);

  const suggestions = useMemo(() => {
    if (!currentSurah) return SURAHS.slice(0, 12);
    return getRelated(currentSurah, SURAHS);
  }, [currentSurah]);

  // Navigate to player if surah clicked from mini player
  const goToPlayer = () => {
    prevSectionRef.current = mainSection;
    setMainSection("player");
  };

  const favoriteSurahs = SURAHS.filter(s => favorites.includes(s.id));

  // ─── Player Tab Content ────────────────────────────────────────────────────
  const playerTabContent = () => {
    let list: Surah[] = [];
    if (playerTab === "suggestions" || playerTab === "selected") list = suggestions;
    else if (playerTab === "suggested") list = SURAHS.filter((_, i) => i % 3 === 0).slice(0, 12);
    else if (playerTab === "short") list = SHORT_SURAHS;
    else if (playerTab === "long") list = LONG_SURAHS;

    if (playerTab === "selected" && selectedSurah) {
      return (
        <div className="space-y-2 fade-in">
          {/* Selected surah highlight */}
          <div className="p-3 rounded-xl mb-2"
            style={{ background: "rgba(46,232,160,0.08)", border: "1px solid rgba(46,232,160,0.25)" }}>
            <div className="text-sm font-bold mb-1" style={{ color: "#2ee8a0" }}>{selectedSurah.name}</div>
            <div className="text-xs" style={{ color: "rgba(160,240,200,0.6)" }}>{selectedSurah.description}</div>
            <div className="text-xs mt-1" style={{ color: "rgba(160,240,200,0.4)" }}>{selectedSurah.reciterNote}</div>
          </div>
          {/* Sub-tabs inside selected */}
          <div className="grid grid-cols-3 gap-1 mb-2">
            {(["suggestions", "short", "long"] as PlayerTab[]).map(t => (
              <button key={t} onClick={() => handlePlayerTabClick(t)}
                className="py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: "rgba(10,40,35,0.6)",
                  color: "rgba(160,240,200,0.7)",
                  border: "1px solid rgba(46,232,160,0.1)",
                }}>
                {t === "suggestions" ? "اقتراحات" : t === "short" ? "قصيرة" : "طويلة"}
              </button>
            ))}
          </div>
          {list.map(s => (
            <SurahCard key={s.id} surah={s} isCurrent={currentSurah?.id === s.id} isPlaying={isPlaying}
              onClick={() => handleSurahClick(s)} visited={visitedTabs.has("selected")} />
          ))}
        </div>
      );
    }

    return (
      <div className="space-y-2 fade-in">
        {list.map(s => (
          <SurahCard key={s.id} surah={s} isCurrent={currentSurah?.id === s.id} isPlaying={isPlaying}
            onClick={() => handleSurahClick(s)} visited={visitedTabs.size > 0} />
        ))}
      </div>
    );
  };

  // ─── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col" style={{ maxWidth: 480, margin: "0 auto", position: "relative" }}>
      {/* Hidden YouTube container */}
      <div ref={containerRef} style={{ position: "fixed", top: -2, left: -2, width: 1, height: 1, opacity: 0, pointerEvents: "none", zIndex: -1 }} />

      {/* ─── HOME SECTION ─── */}
      {mainSection === "home" && (
        <div className="flex-1 flex flex-col pb-20 fade-in">
          {/* Header */}
          <div className="pt-8 px-4 pb-4 text-center">
            <div className="text-2xl font-black gradient-text text-glow mb-1">القرآن الكريم</div>
            <div className="text-sm" style={{ color: "rgba(160,240,200,0.5)" }}>
              بصوت{" "}
              <span style={{
                fontFamily: "var(--font-arabic-calligraphy)",
                fontSize: "1.1rem",
                background: "linear-gradient(135deg, #2ee8a0, #38bdf8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                fontWeight: 700,
              }}>
                {RECITER.name}
              </span>
            </div>
          </div>

          {/* Quran Image */}
          <div className="px-6 mb-6">
            <button
              className="w-full rounded-2xl overflow-hidden quran-image-border glow-green-sm transition-all active:scale-95 relative"
              onClick={() => setMainSection("quran")}
              style={{ aspectRatio: "16/9", display: "block" }}
            >
              {/* Decorative Quran cover */}
              <div className="w-full h-full flex flex-col items-center justify-center"
                style={{
                  background: "linear-gradient(135deg, #041f18 0%, #062e28 40%, #041824 70%, #030f1a 100%)",
                  minHeight: 160,
                }}>
                <div className="text-center px-4">
                  <div className="text-4xl mb-2 opacity-80">📖</div>
                  <div className="text-2xl font-black gradient-text text-glow mb-1">القرآن الكريم</div>
                  <div style={{
                fontFamily: "var(--font-arabic-calligraphy)",
                fontSize: "1.3rem",
                fontWeight: 700,
                background: "linear-gradient(135deg, #2ee8a0, #38bdf8)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
                marginBottom: 12,
                lineHeight: 1.4,
              }}>{RECITER.name}</div>
                  <div className="flex gap-1 justify-center mb-2">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="h-0.5 rounded-full" style={{
                        width: i % 2 === 0 ? 32 : 24,
                        background: "linear-gradient(90deg, #2ee8a0, #38bdf8)",
                        opacity: 0.5 + i * 0.08,
                      }} />
                    ))}
                  </div>
                  <div className="px-3 py-1.5 rounded-full text-sm font-bold inline-block"
                    style={{ background: "rgba(46,232,160,0.15)", color: "#2ee8a0", border: "1px solid rgba(46,232,160,0.3)" }}>
                    اضغط لتصفح السور
                  </div>
                </div>
              </div>
            </button>
          </div>

          {/* Reader info */}
          <div className="mx-4 mb-4 p-3 rounded-xl glass-card">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg"
                style={{ background: "linear-gradient(135deg, rgba(46,232,160,0.2), rgba(56,189,248,0.2))" }}>
                🎙️
              </div>
              <div>
                <div style={{
                  fontFamily: "var(--font-arabic-calligraphy)",
                  fontSize: "1.25rem",
                  fontWeight: 700,
                  background: "linear-gradient(135deg, #2ee8a0, #38bdf8)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  lineHeight: 1.3,
                }}>
                  {RECITER.name}
                </div>
              </div>
            </div>
          </div>

          {/* Recent / Featured surahs */}
          <div className="px-4 mb-3">
            <div className="text-sm font-bold mb-2" style={{ color: "rgba(160,240,200,0.7)" }}>السور المميزة</div>
            <div className="space-y-2">
              {SURAHS.filter(s => [3, 12, 14, 22, 24].includes(s.id)).map(s => (
                <SurahCard key={s.id} surah={s} isCurrent={currentSurah?.id === s.id} isPlaying={isPlaying}
                  onClick={() => handleSurahClick(s, true)} />
              ))}
            </div>
          </div>

          {/* Short surahs */}
          <div className="px-4 mb-3">
            <div className="text-sm font-bold mb-2" style={{ color: "rgba(160,240,200,0.7)" }}>سور قصيرة</div>
            <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar" style={{ direction: "ltr" }}>
              {SHORT_SURAHS.slice(0, 8).map(s => (
                <button key={s.id}
                  className="shrink-0 px-3 py-2 rounded-xl text-right no-tap-highlight glass-card"
                  style={{ minWidth: 110 }}
                  onClick={() => handleSurahClick(s, true)}>
                  <div className="text-xs font-bold" style={{ color: currentSurah?.id === s.id ? "#2ee8a0" : "rgba(220,255,240,0.9)" }}>
                    {s.name}
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "rgba(160,240,200,0.4)" }}>
                    {s.verses > 0 ? `${s.verses} آية` : "أذكار"}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── PLAYER SECTION ─── */}
      {mainSection === "player" && (
        <div className="flex-1 flex flex-col pb-20 fade-in">
          {/* Player Header */}
          <div className="pt-4 px-4 flex items-center gap-3">
            <button onClick={() => setMainSection("home")} className="no-tap-highlight">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="rgba(160,240,200,0.6)">
                <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
              </svg>
            </button>
            <div className="flex-1 text-center">
              <div className="text-xs" style={{ color: "rgba(160,240,200,0.5)" }}>جاري التشغيل</div>
              <div className="text-sm font-bold gradient-text">{currentSurah?.name || "—"}</div>
            </div>
            <button onClick={() => currentSurah && toggleFavorite(currentSurah.id)} className="no-tap-highlight">
              <svg width="22" height="22" viewBox="0 0 24 24"
                fill={currentSurah && favorites.includes(currentSurah.id) ? "#ef4444" : "rgba(160,240,200,0.3)"}>
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            </button>
          </div>

          {/* Surah art / visual - YouTube aspect ratio */}
          <div className="mx-4 mt-3 rounded-2xl overflow-hidden relative"
            style={{ aspectRatio: "16/9", background: "linear-gradient(135deg, rgba(5,30,25,0.9), rgba(3,14,21,0.9))", border: "1px solid rgba(46,232,160,0.15)" }}>
            {/* Background pattern */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-8xl opacity-5 select-none">☽</div>
            </div>

            {/* Surah name */}
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-3xl font-black gradient-text text-glow mb-2">
                {currentSurah?.name || "القرآن الكريم"}
              </div>
              <div className="text-sm" style={{ color: "rgba(160,240,200,0.5)" }}>
                {currentSurah?.type} • {currentSurah && currentSurah.verses > 0 ? `${currentSurah.verses} آية` : ""}
              </div>
              <div className="mt-4">
                <WaveAnimation isPlaying={isPlaying} size="lg" />
              </div>
            </div>

            {/* Pulse rings when playing */}
            {isPlaying && (
              <>
                <div className="absolute inset-0 rounded-2xl pulse-ring" style={{ border: "1px solid rgba(46,232,160,0.2)" }} />
              </>
            )}
          </div>

          {/* Surah info */}
          {currentSurah && (
            <div className="mx-4 mt-3 p-3 rounded-xl"
              style={{ background: "rgba(10,40,35,0.5)", border: "1px solid rgba(46,232,160,0.1)" }}>
              <div className="text-xs" style={{ color: "rgba(160,240,200,0.6)" }}>
                {currentSurah.description}
              </div>
              <div className="text-xs mt-1.5" style={{ color: "rgba(56,189,248,0.6)" }}>
                🎙️ {currentSurah.reciterNote}
              </div>
            </div>
          )}

          {/* Progress */}
          <div className="mx-4 mt-4">
            <ProgressBar currentTime={currentTime} duration={duration} onSeek={seekTo} />
          </div>

          {/* Controls */}
          <div className="mx-4 mt-4">
            <PlayerControls
              playerState={playerState}
              volume={volume}
              playbackRate={playbackRate}
              quality={quality}
              onTogglePlay={togglePlay}
              onSkip={skip}
              onVolumeChange={setVolume}
              onRateChange={setPlaybackRate}
              onQualityChange={setQuality}
            />
          </div>

          {/* Auto-play toggle */}
          <div className="mx-4 mt-3 flex items-center justify-between">
            <span className="text-xs" style={{ color: "rgba(160,240,200,0.5)" }}>تشغيل تلقائي</span>
            <button
              onClick={() => setAutoPlay(v => !v)}
              className="relative w-10 h-5 rounded-full transition-colors"
              style={{ background: autoPlay ? "rgba(46,232,160,0.3)" : "rgba(50,50,50,0.5)" }}>
              <div className="absolute top-0.5 w-4 h-4 rounded-full transition-all"
                style={{ background: autoPlay ? "#2ee8a0" : "rgba(160,240,200,0.3)", left: autoPlay ? "calc(100% - 18px)" : "2px" }} />
            </button>
          </div>

          {/* Player tabs */}
          <div className="mt-4 px-4">
            <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar" style={{ direction: "ltr" }}>
              {([
                { key: "suggestions", label: "اقتراحات" },
                { key: "suggested", label: "مقترحة" },
                { key: "short", label: "سور قصيرة" },
                { key: "long", label: "سور طويلة" },
                ...(selectedSurah ? [{ key: "selected", label: "المختارة" }] : []),
              ] as { key: PlayerTab; label: string }[]).map(tab => (
                <button
                  key={tab.key}
                  onClick={() => handlePlayerTabClick(tab.key)}
                  className="shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all no-tap-highlight"
                  style={{
                    background: playerTab === tab.key ? "linear-gradient(135deg, rgba(46,232,160,0.25), rgba(56,189,248,0.15))" : "rgba(10,40,35,0.6)",
                    color: playerTab === tab.key ? "#2ee8a0" : "rgba(160,240,200,0.5)",
                    border: `1px solid ${playerTab === tab.key ? "rgba(46,232,160,0.4)" : "rgba(46,232,160,0.1)"}`,
                    borderTop: visitedTabs.has(tab.key) && playerTab !== tab.key ? "2px solid #ef4444" : undefined,
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="mt-3 pb-4">
              {playerTabContent()}
            </div>
          </div>
        </div>
      )}

      {/* ─── QURAN SECTION ─── */}
      {(mainSection === "quran" || mainSection === "selected") && (
        <div className="flex-1 flex flex-col pb-20 fade-in">
          {/* Header */}
          <div className="pt-6 px-4 pb-3">
            <div className="flex items-center gap-3 mb-3">
              <button onClick={() => setMainSection("home")} className="no-tap-highlight">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="rgba(160,240,200,0.6)">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
                </svg>
              </button>
              <div>
                <div className="text-lg font-black gradient-text">القرآن الكريم</div>
                <div>
                  <span className="text-xs" style={{ color: "rgba(160,240,200,0.4)" }}>القارئ: </span>
                  <span style={{
                    fontFamily: "var(--font-arabic-calligraphy)",
                    fontSize: "1rem",
                    fontWeight: 700,
                    background: "linear-gradient(135deg, #2ee8a0, #38bdf8)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}>{RECITER.name}</span>
                </div>
              </div>
            </div>

            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              results={searchResults}
              onSelect={s => { handleSurahClick(s, true); setSearchQuery(""); }}
            />
          </div>

          {/* Filters */}
          <div className="px-4 mb-3 flex gap-2">
            {[
              { label: "الكل", filter: "all" },
              { label: "قصيرة", filter: "short" },
              { label: "طويلة", filter: "long" },
            ].map(f => (
              <button key={f.filter}
                className="px-3 py-1 rounded-full text-xs font-medium transition-all"
                style={{
                  background: "rgba(10,40,35,0.6)",
                  color: "rgba(160,240,200,0.6)",
                  border: "1px solid rgba(46,232,160,0.1)",
                }}>
                {f.label}
              </button>
            ))}
          </div>

          {/* Surah list */}
          <div className="px-4 space-y-2 overflow-y-auto flex-1">
            {SURAHS.map(s => (
              <SurahCard key={s.id} surah={s} isCurrent={currentSurah?.id === s.id} isPlaying={isPlaying}
                onClick={() => handleSurahClick(s, true)} />
            ))}
          </div>
        </div>
      )}

      {/* ─── FAVORITES SECTION ─── */}
      {mainSection === "favorites" && (
        <div className="flex-1 flex flex-col pb-20 fade-in">
          <div className="pt-6 px-4 pb-3">
            <div className="flex items-center gap-3 mb-3">
              <button onClick={() => setMainSection("home")} className="no-tap-highlight">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="rgba(160,240,200,0.6)">
                  <path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>
                </svg>
              </button>
              <div className="text-lg font-black gradient-text">المفضلة</div>
            </div>

            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              results={searchResults}
              onSelect={s => { handleSurahClick(s); setSearchQuery(""); }}
            />
          </div>

          {favoriteSurahs.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center" style={{ color: "rgba(160,240,200,0.3)" }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="currentColor" className="mb-3 opacity-30">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
              <div className="text-sm">لا توجد سور مفضلة بعد</div>
              <div className="text-xs mt-1">اضغط على قلب السورة لإضافتها</div>
            </div>
          ) : (
            <div className="px-4 space-y-2">
              {favoriteSurahs.map(s => (
                <SurahCard key={s.id} surah={s} isCurrent={currentSurah?.id === s.id} isPlaying={isPlaying}
                  onClick={() => handleSurahClick(s)} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── MINI PLAYER ─── */}
      {currentSurah && mainSection !== "player" && (
        <div
          className="fixed glass-strong slide-in-bottom"
          style={{
            bottom: 60,
            left: 0,
            right: 0,
            maxWidth: 480,
            margin: "0 auto",
            borderTop: "1px solid rgba(46,232,160,0.2)",
            zIndex: 40,
          }}
          onClick={goToPlayer}
        >
          <div className="px-4 py-2">
            {/* Mini progress */}
            <div className="h-0.5 w-full rounded-full mb-2" style={{ background: "rgba(46,232,160,0.1)" }}>
              <div className="h-full rounded-full"
                style={{
                  width: duration > 0 ? `${(currentTime / duration) * 100}%` : "0%",
                  background: "linear-gradient(90deg, #2ee8a0, #38bdf8)",
                  transition: "width 0.5s linear",
                }} />
            </div>

            <div className="flex items-center gap-3">
              {/* Wave / thumb */}
              <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: "linear-gradient(135deg, rgba(46,232,160,0.15), rgba(56,189,248,0.1))" }}>
                <WaveAnimation isPlaying={isPlaying} size="sm" />
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-bold truncate" style={{ color: "rgba(220,255,240,0.95)" }}>
                  {currentSurah.name}
                </div>
                <div className="text-xs" style={{ color: "rgba(160,240,200,0.4)" }}>
                  {formatTime(currentTime)} / {formatTime(duration)}
                  <span className="mr-2 text-red-400">-{formatTime(Math.max(0, duration - currentTime))}</span>
                </div>
              </div>

              {/* Mini controls */}
              <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                {/* Favorite */}
                <button
                  className="no-tap-highlight w-8 h-8 flex items-center justify-center"
                  onClick={() => toggleFavorite(currentSurah.id)}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24"
                    fill={favorites.includes(currentSurah.id) ? "#ef4444" : "rgba(160,240,200,0.3)"}>
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                  </svg>
                </button>
                {/* Play/Pause */}
                <button
                  className="no-tap-highlight w-9 h-9 rounded-full flex items-center justify-center"
                  style={{ background: "linear-gradient(135deg, rgba(46,232,160,0.3), rgba(56,189,248,0.2))" }}
                  onClick={togglePlay}
                >
                  {isPlaying ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#2ee8a0">
                      <rect x="6" y="4" width="4" height="16" rx="1"/>
                      <rect x="14" y="4" width="4" height="16" rx="1"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="#2ee8a0">
                      <path d="M8 5v14l11-7z"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── BOTTOM NAVIGATION ─── */}
      <div
        className="fixed bottom-0 left-0 right-0 glass-strong"
        style={{
          maxWidth: 480,
          margin: "0 auto",
          borderTop: "1px solid rgba(46,232,160,0.15)",
          zIndex: 50,
        }}
      >
        <div className="flex items-center">
          {/* Home */}
          <NavBtn
            label="الرئيسية"
            active={mainSection === "home"}
            onClick={() => setMainSection("home")}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
              </svg>
            }
          />

          {/* Current surah (player) */}
          {currentSurah ? (
            <NavBtn
              label={currentSurah.name.replace("سورة ", "").slice(0, 6)}
              active={mainSection === "player"}
              onClick={() => setMainSection("player")}
              icon={<WaveAnimation isPlaying={isPlaying} size="sm" color={mainSection === "player" ? "#2ee8a0" : "rgba(160,240,200,0.4)"} />}
            />
          ) : (
            <NavBtn
              label="المشغل"
              active={false}
              onClick={() => {}}
              icon={
                <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
                </svg>
              }
              disabled
            />
          )}

          {/* Quran */}
          <NavBtn
            label="القرآن"
            active={mainSection === "quran"}
            onClick={() => setMainSection("quran")}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4z"/>
              </svg>
            }
          />

          {/* Favorites */}
          <NavBtn
            label="المفضلة"
            active={mainSection === "favorites"}
            onClick={() => setMainSection("favorites")}
            badge={favorites.length > 0 ? favorites.length : undefined}
            icon={
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
              </svg>
            }
          />
        </div>
      </div>
    </div>
  );
}

// ─── NavBtn ───────────────────────────────────────────────────────────────────
function NavBtn({
  label,
  active,
  onClick,
  icon,
  badge,
  disabled = false,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  badge?: number;
  disabled?: boolean;
}) {
  return (
    <button
      className="flex-1 flex flex-col items-center py-2 gap-0.5 no-tap-highlight relative transition-all active:scale-95"
      style={{ opacity: disabled ? 0.35 : 1 }}
      onClick={disabled ? undefined : onClick}
    >
      <div style={{ color: active ? "#2ee8a0" : "rgba(160,240,200,0.35)" }}>
        {icon}
      </div>
      <span className="text-xs" style={{ color: active ? "#2ee8a0" : "rgba(160,240,200,0.35)" }}>
        {label}
      </span>
      {active && (
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full"
          style={{ background: "#2ee8a0" }} />
      )}
      {badge !== undefined && (
        <div className="absolute top-1 right-3 w-4 h-4 rounded-full flex items-center justify-center text-xs font-bold"
          style={{ background: "#ef4444", color: "#fff", fontSize: 9 }}>
          {badge}
        </div>
      )}
    </button>
  );
}
