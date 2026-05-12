import { useEffect, useRef, useState, useCallback } from "react";

declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

export type PlayerState = "unstarted" | "playing" | "paused" | "buffering" | "ended";

interface UseYouTubePlayerOptions {
  onEnded?: () => void;
  onStateChange?: (state: PlayerState) => void;
  onReady?: () => void;
}

export function useYouTubePlayer(options: UseYouTubePlayerOptions = {}) {
  const playerRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [playerState, setPlayerState] = useState<PlayerState>("unstarted");
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(80);
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [quality, setQualityState] = useState("medium");
  const [isReady, setIsReady] = useState(false);
  const [currentVideoId, setCurrentVideoId] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const startTimeTracking = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      if (playerRef.current && typeof playerRef.current.getCurrentTime === "function") {
        try {
          const ct = playerRef.current.getCurrentTime() || 0;
          const dur = playerRef.current.getDuration() || 0;
          setCurrentTime(ct);
          setDuration(dur);
        } catch {}
      }
    }, 500);
  }, []);

  const stopTimeTracking = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const initPlayer = useCallback((videoId: string) => {
    if (!containerRef.current) return;

    if (playerRef.current) {
      try {
        playerRef.current.destroy();
      } catch {}
      playerRef.current = null;
    }

    setIsReady(false);
    setCurrentTime(0);
    setDuration(0);

    playerRef.current = new window.YT.Player(containerRef.current, {
      height: "1",
      width: "1",
      videoId,
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        rel: 0,
        playsinline: 1,
      },
      events: {
        onReady: (event: any) => {
          event.target.setVolume(volume);
          event.target.setPlaybackRate(playbackRate);
          try { event.target.setPlaybackQuality(quality); } catch {}
          setIsReady(true);
          setCurrentVideoId(videoId);
          optionsRef.current.onReady?.();
        },
        onStateChange: (event: any) => {
          const stateMap: Record<number, PlayerState> = {
            [-1]: "unstarted",
            [0]: "ended",
            [1]: "playing",
            [2]: "paused",
            [3]: "buffering",
            [5]: "unstarted",
          };
          const state = stateMap[event.data] || "unstarted";
          setPlayerState(state);
          optionsRef.current.onStateChange?.(state);

          if (state === "playing") {
            startTimeTracking();
          } else if (state === "ended") {
            stopTimeTracking();
            optionsRef.current.onEnded?.();
          } else if (state === "paused") {
            stopTimeTracking();
          }
        },
      },
    });
  }, [volume, playbackRate, quality, startTimeTracking, stopTimeTracking]);

  useEffect(() => {
    const loadAPI = () => {
      if (window.YT && window.YT.Player) return;
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    };

    if (window.YT && window.YT.Player) {
      return;
    }

    const existingCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      existingCallback?.();
    };

    loadAPI();

    return () => {
      stopTimeTracking();
      if (playerRef.current) {
        try { playerRef.current.destroy(); } catch {}
      }
    };
  }, [stopTimeTracking]);

  const loadVideo = useCallback((videoId: string) => {
    const doLoad = () => initPlayer(videoId);
    if (window.YT && window.YT.Player) {
      doLoad();
    } else {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        doLoad();
      };
      if (!document.querySelector('script[src*="youtube.com/iframe_api"]')) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(tag);
      }
    }
  }, [initPlayer]);

  const play = useCallback(() => {
    try { playerRef.current?.playVideo(); } catch {}
  }, []);

  const pause = useCallback(() => {
    try { playerRef.current?.pauseVideo(); } catch {}
  }, []);

  const togglePlay = useCallback(() => {
    if (playerState === "playing") pause();
    else play();
  }, [playerState, play, pause]);

  const seekTo = useCallback((seconds: number) => {
    try {
      playerRef.current?.seekTo(seconds, true);
      setCurrentTime(seconds);
    } catch {}
  }, []);

  const skip = useCallback((seconds: number) => {
    try {
      const ct = playerRef.current?.getCurrentTime() || 0;
      const dur = playerRef.current?.getDuration() || 0;
      const newTime = Math.max(0, Math.min(dur, ct + seconds));
      playerRef.current?.seekTo(newTime, true);
      setCurrentTime(newTime);
    } catch {}
  }, []);

  const setVolume = useCallback((val: number) => {
    setVolumeState(val);
    try { playerRef.current?.setVolume(val); } catch {}
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    try { playerRef.current?.setPlaybackRate(rate); } catch {}
  }, []);

  const setQuality = useCallback((q: string) => {
    setQualityState(q);
    try { playerRef.current?.setPlaybackQuality(q); } catch {}
  }, []);

  return {
    containerRef,
    playerState,
    currentTime,
    duration,
    volume,
    playbackRate,
    quality,
    isReady,
    currentVideoId,
    loadVideo,
    play,
    pause,
    togglePlay,
    seekTo,
    skip,
    setVolume,
    setPlaybackRate,
    setQuality,
  };
}
