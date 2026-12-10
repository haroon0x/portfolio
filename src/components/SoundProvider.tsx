import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Play, Square } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const STORAGE_KEY = 'haroon0x-sound';

interface SoundContextValue {
  playing: boolean;
  started: boolean;
  toggleStop: () => void;
  attachVideo: (element: HTMLVideoElement | null) => void;
  detachVideo: () => void;
  finishToLoop: () => void;
  duck: (level?: number, durationMs?: number) => void;
  restore: (durationMs?: number) => void;
}

const SoundContext = createContext<SoundContextValue | null>(null);

export function useSound() {
  const context = useContext(SoundContext);
  if (!context) throw new Error('useSound must be used within SoundProvider');
  return context;
}

function readStoredPreference(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function storePreference(on: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off');
  } catch {
    return;
  }
}

export default function SoundProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLVideoElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fadeRef = useRef<number | null>(null);
  const generationRef = useRef(0);
  const targetVolumeRef = useRef(1);
  const prefOnRef = useRef(true);
  const audibleRef = useRef(false);
  const adoptedRef = useRef(false);
  const loopStartedRef = useRef(false);
  const setAudioRef = useCallback((element: HTMLVideoElement | null) => {
    audioRef.current = element;
    if (element) element.muted = true;
  }, []);
  const removeGestureRef = useRef<(() => void) | null>(null);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [liftBottom, setLiftBottom] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    prefOnRef.current = readStoredPreference();
  }, []);

  const clearFade = useCallback(() => {
    if (fadeRef.current !== null) {
      window.clearInterval(fadeRef.current);
      fadeRef.current = null;
    }
  }, []);

  const fadeTo = useCallback(
    (element: HTMLMediaElement, target: number, durationMs: number, onDone?: () => void) => {
      clearFade();
      if (durationMs <= 0) {
        element.volume = target;
        onDone?.();
        return;
      }
      const startVolume = element.volume;
      const startedAt = performance.now();
      fadeRef.current = window.setInterval(() => {
        const progress = Math.min(1, (performance.now() - startedAt) / durationMs);
        element.volume = startVolume + (target - startVolume) * progress;
        if (progress >= 1) {
          clearFade();
          onDone?.();
        }
      }, 40);
    },
    [clearFade],
  );

  const getActiveMedia = useCallback((): HTMLMediaElement | null => {
    if (adoptedRef.current) return audioRef.current;
    return videoRef.current ?? audioRef.current;
  }, []);

  const markAudible = useCallback(() => {
    audibleRef.current = true;
    setPlaying(true);
    setStarted(true);
  }, []);

  const beginLoop = useCallback(
    (offset: number, fadeMs = 300) => {
      const audio = audioRef.current;
      if (!audio) return;
      adoptedRef.current = true;
      const generation = ++generationRef.current;
      const wasAudible = audibleRef.current;
      audio.currentTime = Math.max(0, offset);
      if (!audio.paused) {
        if (wasAudible && prefOnRef.current) {
          audio.muted = false;
          audio.volume = 0;
          markAudible();
          fadeTo(audio, targetVolumeRef.current, fadeMs);
        }
        return;
      }
      audio.muted = true;
      audio.volume = 0;
      const startPlayback = () =>
        audio.play().then(() => {
          if (generation !== generationRef.current) return;
          if (wasAudible && prefOnRef.current) {
            audio.muted = false;
            markAudible();
            fadeTo(audio, targetVolumeRef.current, fadeMs);
          }
        });
      void startPlayback().catch(() => {
        const retry = () => {
          audio.removeEventListener('canplay', retry);
          void startPlayback().catch(() => undefined);
        };
        audio.addEventListener('canplay', retry);
      });
    },
    [fadeTo, markAudible],
  );

  const startAudible = useCallback(() => {
    const element = getActiveMedia();
    if (!element) return;
    const generation = ++generationRef.current;
    const isVideo = element === videoRef.current && !adoptedRef.current;
    if (isVideo) {
      const video = element as HTMLVideoElement;
      video.defaultMuted = false;
    }
    element.muted = false;
    element.volume = 0;
    void element
      .play()
      .then(() => {
        if (generation !== generationRef.current) return;
        markAudible();
        fadeTo(element, targetVolumeRef.current, 480);
      })
      .catch(() => {
        if (generation !== generationRef.current || !isVideo) return;
        const video = element as HTMLVideoElement;
        video.muted = true;
        video.defaultMuted = true;
        void video.play().catch(() => undefined);
      });
  }, [fadeTo, getActiveMedia, markAudible]);

  const attachVideo = useCallback(
    (element: HTMLVideoElement | null) => {
      videoRef.current = element;
      if (!element || adoptedRef.current || !prefOnRef.current) return;
      const generation = ++generationRef.current;
      element.defaultMuted = false;
      element.muted = false;
      element.volume = 0;
      void element
        .play()
        .then(() => {
          if (generation !== generationRef.current) return;
          markAudible();
          fadeTo(element, targetVolumeRef.current, 480);
        })
        .catch(() => {
          if (generation !== generationRef.current) return;
          element.muted = true;
          element.defaultMuted = true;
          void element.play().catch(() => undefined);
        });
    },
    [fadeTo, markAudible],
  );

  const detachVideo = useCallback(
    () => {
      videoRef.current = null;
      if (adoptedRef.current) return;
      adoptedRef.current = true;
      if (!audibleRef.current || !prefOnRef.current) return;
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        audio.muted = false;
        audio.volume = 0;
        fadeTo(audio, targetVolumeRef.current, 300);
        return;
      }
      beginLoop(0);
    },
    [beginLoop, fadeTo],
  );

  const finishToLoop = useCallback(() => {
    if (adoptedRef.current) return;
    adoptedRef.current = true;
    const wasAudible = audibleRef.current;
    const video = videoRef.current;
    const audio = audioRef.current;
    if (video) video.volume = 0;
    if (!wasAudible || !prefOnRef.current) return;
    if (audio && !audio.paused) {
      audio.muted = false;
      audio.volume = 0;
      fadeTo(audio, targetVolumeRef.current, 300);
      return;
    }
    beginLoop(0, 300);
  }, [beginLoop, fadeTo]);

  const duck = useCallback(
    (level = 0.6, durationMs = 160) => {
      targetVolumeRef.current = level;
      const element = getActiveMedia();
      if (!element) return;
      if (audibleRef.current) fadeTo(element, level, durationMs);
      else element.volume = level;
    },
    [fadeTo, getActiveMedia],
  );

  const restore = useCallback(
    (durationMs = 1400) => {
      targetVolumeRef.current = 1;
      const element = getActiveMedia();
      if (!element) return;
      if (audibleRef.current) fadeTo(element, 1, durationMs);
      else element.volume = 1;
    },
    [fadeTo, getActiveMedia],
  );

  const stopAll = useCallback(() => {
    generationRef.current += 1;
    prefOnRef.current = false;
    storePreference(false);
    removeGestureRef.current?.();
    clearFade();
    const element = getActiveMedia();
    if (element) {
      element.volume = 0;
      if (element === videoRef.current && !adoptedRef.current) {
        element.muted = true;
      } else {
        element.pause();
      }
      element.volume = targetVolumeRef.current;
    }
    audibleRef.current = false;
    setPlaying(false);
  }, [clearFade, getActiveMedia]);

  const toggleStop = useCallback(() => {
    if (audibleRef.current) {
      stopAll();
      return;
    }
    prefOnRef.current = true;
    storePreference(true);
    startAudible();
  }, [startAudible, stopAll]);

  useEffect(() => {
    const unlock = () => {
      if (!prefOnRef.current) return;
      if (!loopStartedRef.current) {
        loopStartedRef.current = true;
        const audio = audioRef.current;
        if (audio && audio.paused) {
          audio.muted = true;
          audio.volume = 0;
          void audio.play().catch(() => undefined);
        }
      }
      if (audibleRef.current && !adoptedRef.current) return;
      if (!videoRef.current && !adoptedRef.current) return;
      const audio = audioRef.current;
      if (audibleRef.current && adoptedRef.current && audio && !audio.paused) return;
      startAudible();
    };
    const remove = () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
    };
    removeGestureRef.current = remove;
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true });
    return remove;
  }, [startAudible]);

  useEffect(() => {
    const onVisibility = () => {
      if (!document.hidden) {
        const audio = audioRef.current;
        if (adoptedRef.current && audibleRef.current && audio && audio.paused) {
          beginLoop(audio.currentTime, 300);
        }
        return;
      }
      const element = getActiveMedia();
      if (!element || !audibleRef.current) return;
      clearFade();
      element.pause();
      element.volume = targetVolumeRef.current;
      audibleRef.current = false;
      setPlaying(false);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [beginLoop, clearFade, getActiveMedia]);

  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setLiftBottom(entry.isIntersecting ? Math.round(footer.getBoundingClientRect().height) + 12 : null);
      },
      { threshold: 0 },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useEffect(
    () => () => {
      clearFade();
    },
    [clearFade],
  );

  const value: SoundContextValue = {
    playing,
    started,
    toggleStop,
    attachVideo,
    detachVideo,
    finishToLoop,
    duck,
    restore,
  };

  return (
    <SoundContext.Provider value={value}>
      {children}
      <video
        ref={setAudioRef}
        src="/audio/let-it-happen-loop.mp4"
        loop
        muted
        autoPlay
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none fixed right-0 bottom-0 h-px w-px opacity-0"
      />
      <AnimatePresence>
        {started && (
          <motion.button
            key="music-stop"
            type="button"
            onClick={toggleStop}
            aria-pressed={playing}
            aria-label={playing ? 'Stop Let It Happen music' : 'Play Let It Happen music'}
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
            style={liftBottom !== null ? { bottom: liftBottom } : undefined}
            className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-[80] flex min-h-11 items-center gap-2 rounded-control border border-border-strong bg-surface/90 px-3.5 font-mono text-label uppercase tracking-label-wide text-text-primary shadow-header backdrop-blur-xl transition-[border-color,color,transform] duration-fast ease-snap hover:border-accent hover:text-accent active:scale-[0.97] sm:right-6 sm:bottom-6"
          >
            {playing ? (
              <Square className="h-3 w-3 fill-current" aria-hidden="true" />
            ) : (
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {playing ? 'Stop' : 'Play'}
          </motion.button>
        )}
      </AnimatePresence>
    </SoundContext.Provider>
  );
}
