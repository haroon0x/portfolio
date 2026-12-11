import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Play, Square } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const STORAGE_KEY = 'haroon0x-sound';
const LOOP_DURATION = 23;

interface SoundContextValue {
  playing: boolean;
  started: boolean;
  toggleStop: () => void;
  attachVideo: (element: HTMLVideoElement | null) => void;
  detachVideo: () => void;
  finishToLoop: () => void;
  primeLoop: () => void;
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
  const prefOnRef = useRef(typeof window === 'undefined' ? true : readStoredPreference());
  const audibleRef = useRef(false);
  const adoptedRef = useRef(false);
  const loopStartedRef = useRef(false);
  const gestureRef = useRef(false);
  const resumeVisibleRef = useRef(false);
  const removeGestureRef = useRef<(() => void) | null>(null);
  const setAudioRef = useCallback((element: HTMLVideoElement | null) => {
    audioRef.current = element;
    if (element) element.muted = true;
  }, []);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [liftBottom, setLiftBottom] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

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

  const hasActivation = useCallback(() => {
    if (gestureRef.current) return true;
    const activation = (navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }).userActivation;
    return activation?.hasBeenActive === true;
  }, []);

  const attemptAudible = useCallback(
    (element: HTMLMediaElement, generation: number, fadeMs: number) => {
      if (generation !== generationRef.current) return;
      const isVideo = element === videoRef.current && !adoptedRef.current;
      let pausedByPolicy = false;
      const onPause = () => {
        pausedByPolicy = true;
      };
      element.addEventListener('pause', onPause);
      element.muted = false;
      if (isVideo) element.defaultMuted = false;
      if (element.volume > 0) element.volume = 0;

      const revert = () => {
        element.removeEventListener('pause', onPause);
        if (generation !== generationRef.current) return;
        element.muted = true;
        if (isVideo) element.defaultMuted = true;
        element.volume = targetVolumeRef.current;
        audibleRef.current = false;
        setPlaying(false);
        if (element.paused) void element.play().catch(() => undefined);
      };

      const settle = (allowed: boolean) => {
        element.removeEventListener('pause', onPause);
        if (generation !== generationRef.current) return;
        if (!allowed || pausedByPolicy || element.paused || document.hidden) {
          revert();
          return;
        }
        markAudible();
        const guard = () => {
          if (generation !== generationRef.current || document.hidden || !prefOnRef.current) return;
          element.muted = true;
          if (isVideo) element.defaultMuted = true;
          audibleRef.current = false;
          setPlaying(false);
          if (element.paused) void element.play().catch(() => undefined);
        };
        element.addEventListener('pause', guard, { once: true });
        window.setTimeout(() => element.removeEventListener('pause', guard), 1200);
        fadeTo(element, targetVolumeRef.current, fadeMs);
      };

      let playback: Promise<void>;
      try {
        playback = element.play();
      } catch {
        revert();
        return;
      }
      if (!playback) {
        revert();
        return;
      }
      playback.then(() => window.setTimeout(() => settle(true), 0)).catch(revert);
    },
    [fadeTo, markAudible],
  );

  const startAudible = useCallback(() => {
    const element = getActiveMedia();
    if (!element) return;
    const generation = ++generationRef.current;
    if (element === audioRef.current) {
      adoptedRef.current = true;
      setStarted(true);
    }
    if (element.paused) {
      element.muted = true;
      if (element === videoRef.current) element.defaultMuted = true;
      void element
        .play()
        .then(() => {
          if (generation === generationRef.current) attemptAudible(element, generation, 480);
        })
        .catch(() => {
          if (generation === generationRef.current) setPlaying(false);
        });
      return;
    }
    attemptAudible(element, generation, 480);
  }, [attemptAudible, getActiveMedia]);

  const startMutedLoop = useCallback(
    (audio: HTMLVideoElement, offset: number, generation: number, onReady?: () => void) => {
      audio.muted = true;
      audio.volume = 0;
      const seek = () => {
        try {
          audio.currentTime = offset;
        } catch {
          return;
        }
      };
      if (audio.readyState >= 1) seek();
      else audio.addEventListener('loadedmetadata', seek, { once: true });
      const finish = () => {
        if (generation !== generationRef.current) return;
        seek();
        onReady?.();
      };
      void audio
        .play()
        .then(finish)
        .catch(() => {
          if (generation !== generationRef.current) return;
          audio.addEventListener(
            'canplay',
            () => {
              void audio.play().then(finish).catch(() => undefined);
            },
            { once: true },
          );
        });
    },
    [],
  );

  const beginLoop = useCallback(
    (offset: number, fadeMs = 300) => {
      const audio = audioRef.current;
      if (!audio) return;
      const wasAudible = audibleRef.current;
      adoptedRef.current = true;
      loopStartedRef.current = true;
      const generation = ++generationRef.current;
      const target = Number.isFinite(offset) ? Math.max(0, Math.min(offset, LOOP_DURATION - 0.5)) : 0;
      setStarted(true);
      audibleRef.current = false;
      setPlaying(false);
      const afterReady = () => {
        if (generation !== generationRef.current) return;
        if (wasAudible || hasActivation()) attemptAudible(audio, generation, fadeMs);
      };
      if (!audio.paused) {
        afterReady();
        return;
      }
      startMutedLoop(audio, target, generation, afterReady);
    },
    [attemptAudible, hasActivation, startMutedLoop],
  );

  const primeLoop = useCallback(() => {
    if (loopStartedRef.current || adoptedRef.current || !prefOnRef.current) return;
    const audio = audioRef.current;
    const video = videoRef.current;
    if (!audio || !video) return;
    loopStartedRef.current = true;
    const offset = Math.max(0, Math.min(video.currentTime, LOOP_DURATION - 0.5));
    startMutedLoop(audio, offset, ++generationRef.current);
  }, [startMutedLoop]);

  const attachVideo = useCallback(
    (element: HTMLVideoElement | null) => {
      videoRef.current = element;
      if (!element || adoptedRef.current || !prefOnRef.current) return;
      const generation = ++generationRef.current;
      attemptAudible(element, generation, 480);
    },
    [attemptAudible],
  );

  const detachVideo = useCallback(() => {
    const video = videoRef.current;
    const offset = video && Number.isFinite(video.currentTime) ? video.currentTime : 0;
    const wasAudible = audibleRef.current;
    videoRef.current = null;
    if (adoptedRef.current) return;
    adoptedRef.current = true;
    generationRef.current += 1;
    if (!wasAudible || !prefOnRef.current) return;
    targetVolumeRef.current = 1;
    beginLoop(offset, 300);
  }, [beginLoop]);

  const finishToLoop = useCallback(() => {
    if (adoptedRef.current) return;
    const video = videoRef.current;
    const offset = video && Number.isFinite(video.currentTime) ? video.currentTime : 0;
    if (video) video.volume = 0;
    if (!prefOnRef.current) {
      adoptedRef.current = true;
      return;
    }
    targetVolumeRef.current = 1;
    beginLoop(offset, 300);
  }, [beginLoop]);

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
    gestureRef.current = false;
    removeGestureRef.current?.();
    removeGestureRef.current = null;
    clearFade();
    const element = getActiveMedia();
    if (element) {
      element.volume = 0;
      if (element === videoRef.current && !adoptedRef.current) {
        element.muted = true;
        element.defaultMuted = true;
      } else {
        element.pause();
        element.muted = true;
      }
      element.volume = targetVolumeRef.current;
    }
    audibleRef.current = false;
    setPlaying(false);
  }, [clearFade, getActiveMedia]);

  const toggleStop = useCallback(() => {
    if (audibleRef.current || playing) {
      stopAll();
      return;
    }
    prefOnRef.current = true;
    storePreference(true);
    startAudible();
  }, [playing, startAudible, stopAll]);

  useEffect(() => {
    const unlock = (event: Event) => {
      const target = event.target;
      if (target instanceof Element && target.closest('[data-sound-control]')) return;
      if (!prefOnRef.current) return;
      gestureRef.current = true;
      const video = videoRef.current;
      if (!video && !adoptedRef.current) return;
      if (audibleRef.current && !adoptedRef.current) return;
      const audio = audioRef.current;
      if (audibleRef.current && adoptedRef.current && audio && !audio.paused) return;
      startAudible();
    };
    const remove = () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
      if (removeGestureRef.current === remove) removeGestureRef.current = null;
    };
    removeGestureRef.current = remove;
    window.addEventListener('pointerdown', unlock, { capture: true, passive: true });
    window.addEventListener('keydown', unlock, { capture: true });
    return remove;
  }, [startAudible]);

  useEffect(() => {
    const onVisibility = () => {
      const element = getActiveMedia();
      if (document.hidden) {
        if (!element || !audibleRef.current) return;
        resumeVisibleRef.current = true;
        clearFade();
        element.pause();
        element.volume = targetVolumeRef.current;
        audibleRef.current = false;
        setPlaying(false);
        return;
      }
      if (!resumeVisibleRef.current) return;
      resumeVisibleRef.current = false;
      if (!prefOnRef.current) return;
      const active = getActiveMedia();
      if (!active) return;
      const generation = ++generationRef.current;
      if (active.paused) {
        active.muted = true;
        if (active === videoRef.current) active.defaultMuted = true;
        void active
          .play()
          .then(() => {
            if (generation === generationRef.current) attemptAudible(active, generation, 300);
          })
          .catch(() => undefined);
        return;
      }
      attemptAudible(active, generation, 300);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [attemptAudible, clearFade, getActiveMedia]);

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
    primeLoop,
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
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none fixed right-0 bottom-0 h-px w-px opacity-0"
      />
      <AnimatePresence>
        {started && (
          <motion.button
            key="music-stop"
            type="button"
            data-sound-control=""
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
