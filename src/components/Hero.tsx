import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ActionLink, ControlChip, MonoLabel } from '../ds';
import DontClickButton from './DontClickButton';
import { useSound } from './SoundProvider';
import { scrollToElement } from '../lib/scroll';

const PHRASE_AT = 15;
const FREEZE_AT = 15.38;
const EXIT_MS = 1150;
const SKIP_EXIT_MS = 420;
const STALL_MS = 3000;
const TAP_FALLBACK_MS = 6000;
const LOOP_PRIME_AT = 12;
const GRAIN_BG = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='320'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='1' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

interface CaptionWord {
  text: string;
  accent?: boolean;
}

interface Caption {
  at: number;
  words: CaptionWord[];
}

const CAPTIONS: Caption[] = [
  { at: PHRASE_AT, words: [{ text: 'Check' }, { text: 'it' }, { text: 'out.', accent: true }] },
];

type IntroPhase = 'intro' | 'holding' | 'fading' | 'done';

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const stage = (elapsed: number, delay: number, duration: number) => clamp01((elapsed - delay) / duration);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number) => t * t * t;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeInOutQuint = (t: number) => (t < 0.5 ? 16 * t * t * t * t * t : 1 - Math.pow(-2 * t + 2, 5) / 2);
const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const quantize = (value: number, step: number) => Math.round(value / step) * step;

export default function Hero() {
  const shouldReduceMotion = useReducedMotion();
  const { attachVideo, detachVideo, duck, restore, finishToLoop, primeLoop } = useSound();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const handsRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const copyChildrenRef = useRef<Array<HTMLElement | null>>([]);
  const grainRef = useRef<HTMLDivElement>(null);
  const theatreRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const captionRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const startedRef = useRef(false);
  const phaseRef = useRef<IntroPhase>('done');
  const duckRef = useRef(duck);
  const restoreRef = useRef(restore);
  const restoredRef = useRef(false);
  const entranceStartRef = useRef<number | null>(null);
  const entranceFrozenRef = useRef<number | null>(null);
  const freezeAtRef = useRef<number | null>(null);
  const exitStartRef = useRef<number | null>(null);
  const exitDurationRef = useRef(EXIT_MS);
  const frozenRef = useRef(false);
  const prevTRef = useRef(-1);

  const setVideoRef = useCallback(
    (el: HTMLVideoElement | null) => {
      if (el) {
        videoRef.current = el;
        el.defaultMuted = true;
        el.muted = true;
      } else {
        detachVideo();
        videoRef.current = null;
      }
    },
    [detachVideo],
  );

  const retryMutedPlayback = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.paused === false || document.hidden || phaseRef.current === 'done') return;
    video.muted = true;
    video.defaultMuted = true;
    void video.play().catch(() => undefined);
  }, []);

  const markBlockedIfStillPaused = useCallback((delayMs = 800) => {
    window.setTimeout(() => {
      const video = videoRef.current;
      if (video && video.paused && !document.hidden && phaseRef.current === 'intro') setBlocked(true);
    }, delayMs);
  }, []);

  const hiddenAtRef = useRef<number | null>(null);
  const lastAdvanceRef = useRef(0);
  const lastTimeRef = useRef(-1);
  const lastFilterRef = useRef('');
  const lastGrainOpacityRef = useRef(-1);
  const lastGrainStepRef = useRef(-1);
  const lastOriginRef = useRef('');
  const lastOpacityRef = useRef('');
  const lastTransformRef = useRef('');
  const captionIndexRef = useRef(-1);
  const loopPrimedRef = useRef(false);
  const isDesktopRef = useRef(false);
  const focusWasInControlsRef = useRef(false);

  const [phase, setPhase] = useState<IntroPhase>('done');
  const [hasPlayed, setHasPlayed] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [captionIndex, setCaptionIndex] = useState(-1);

  const reduced = shouldReduceMotion === true;
  const introAvailable = shouldReduceMotion === false;
  const showVideo = introAvailable && phase !== 'done' && !reduced;
  const copyVisible = phase === 'fading' || phase === 'done';

  useEffect(() => {
    phaseRef.current = phase;
    const el = copyRef.current;
    if (!el) return;
    if (phase !== 'done') el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }, [phase]);

  useEffect(() => {
    duckRef.current = duck;
    restoreRef.current = restore;
  }, [duck, restore]);

  useEffect(() => {
    if (introAvailable && !startedRef.current) {
      startedRef.current = true;
      setPhase('intro');
    }
  }, [introAvailable]);

  useEffect(() => {
    if (showVideo && entranceStartRef.current === null) entranceStartRef.current = performance.now();
  }, [showVideo]);

  const clearCopyStyles = useCallback(() => {
    for (const el of copyChildrenRef.current) {
      if (!el) continue;
      el.style.opacity = '';
      el.style.transform = '';
      el.style.filter = '';
    }
    if (copyRef.current) {
      copyRef.current.style.opacity = '';
      copyRef.current.style.transform = '';
      copyRef.current.style.filter = '';
    }
    if (handsRef.current) {
      handsRef.current.style.opacity = '';
      handsRef.current.style.transform = '';
      handsRef.current.style.filter = '';
    }
  }, []);

  const finishIntro = useCallback(() => {
    if (phaseRef.current === 'done') return;
    phaseRef.current = 'done';
    if (startedRef.current) finishToLoop();
    clearCopyStyles();
    setPhase('done');
    if (focusWasInControlsRef.current) {
      focusWasInControlsRef.current = false;
      headingRef.current?.focus({ preventScroll: true });
    }
  }, [clearCopyStyles, finishToLoop]);

  const startExit = useCallback(
    (durationMs: number) => {
      if (phaseRef.current !== 'intro' && phaseRef.current !== 'holding') return;
      const controls = controlsRef.current;
      if (controls) {
        if (controls.contains(document.activeElement)) {
          focusWasInControlsRef.current = true;
          headingRef.current?.focus({ preventScroll: true });
        }
        controls.setAttribute('inert', '');
        controls.setAttribute('aria-hidden', 'true');
        controls.style.pointerEvents = 'none';
      }
      for (const el of copyChildrenRef.current) {
        if (!el) continue;
        el.style.opacity = '0';
        el.style.transform = 'translate3d(0, 8px, 0)';
        el.style.filter = 'blur(2px)';
      }
      handsRef.current?.querySelectorAll('img').forEach((img) => {
        img.getAnimations().forEach((animation) => {
          animation.cancel();
          animation.play();
        });
      });
      if (entranceFrozenRef.current === null && entranceStartRef.current !== null) {
        entranceFrozenRef.current = Math.max(0, performance.now() - entranceStartRef.current);
      }
      phaseRef.current = 'fading';
      exitDurationRef.current = durationMs;
      exitStartRef.current = performance.now();
      setPhase('fading');
    },
    [],
  );

  useEffect(() => {
    if (reduced && phaseRef.current !== 'done') finishIntro();
  }, [reduced, finishIntro]);

  useEffect(() => {
    if (phase !== 'intro' || hasPlayed) return;
    const fallbackTimer = window.setTimeout(() => {
      if (document.hidden) return;
      const video = videoRef.current;
      if (!video || !video.paused) return;
      retryMutedPlayback();
      markBlockedIfStillPaused();
    }, TAP_FALLBACK_MS);
    return () => window.clearTimeout(fallbackTimer);
  }, [phase, hasPlayed, retryMutedPlayback, markBlockedIfStillPaused]);

  useEffect(() => {
    if (phase !== 'fading') return;
    const watchdog = window.setInterval(() => {
      if (exitStartRef.current !== null && performance.now() - exitStartRef.current >= exitDurationRef.current) {
        finishIntro();
      }
    }, 100);
    return () => window.clearInterval(watchdog);
  }, [phase, finishIntro]);

  useEffect(() => {
    if (phase !== 'intro') return;
    lastAdvanceRef.current = performance.now();
    const stall = window.setInterval(() => {
      const video = videoRef.current;
      if (!video || document.hidden) return;
      if (video.currentTime !== lastTimeRef.current) {
        lastTimeRef.current = video.currentTime;
        lastAdvanceRef.current = performance.now();
        return;
      }
      if (hasPlayed && performance.now() - lastAdvanceRef.current > STALL_MS) {
        if (video.paused) {
          retryMutedPlayback();
          markBlockedIfStillPaused();
        } else startExit(SKIP_EXIT_MS);
      }
    }, 500);
    return () => window.clearInterval(stall);
  }, [phase, hasPlayed, startExit, retryMutedPlayback, markBlockedIfStillPaused]);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || (phase !== 'intro' && phase !== 'holding' && phase !== 'fading')) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.intersectionRatio === 0 && entry.boundingClientRect.top < 0)) {
          finishIntro();
        }
      },
      { threshold: [0, 0.25] },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, [phase, finishIntro]);

  useEffect(() => {
    if (!showVideo) return;
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAtRef.current = performance.now();
        if (phaseRef.current === 'fading') {
          finishIntro();
        } else {
          videoRef.current?.pause();
        }
        return;
      }
      const hiddenAt = hiddenAtRef.current;
      hiddenAtRef.current = null;
      if (hiddenAt !== null) {
        const delta = performance.now() - hiddenAt;
        if (entranceStartRef.current !== null) entranceStartRef.current += delta;
        if (exitStartRef.current !== null) exitStartRef.current += delta;
        if (freezeAtRef.current !== null) freezeAtRef.current += delta;
      }
      if (phaseRef.current === 'intro' && !frozenRef.current) {
        const video = videoRef.current;
        if (video)
          void video.play().catch(() => {
            retryMutedPlayback();
            markBlockedIfStillPaused();
          });
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [showVideo, finishIntro, retryMutedPlayback, markBlockedIfStillPaused]);

  useEffect(() => {
    if (showVideo) attachVideo(videoRef.current);
  }, [showVideo, attachVideo]);

  useEffect(() => {
    if (!showVideo && scrimRef.current) scrimRef.current.style.opacity = '';
  }, [showVideo]);

  useEffect(() => {
    if (!showVideo) return;
    const video = videoRef.current;
    if (!video) return;
    let cancelled = false;
    const start = () => {
      const playback = video.play();
      if (!playback) return;
      void playback.catch(() => {
        if (cancelled) return;
        video.muted = true;
        video.defaultMuted = true;
        void video
          .play()
          .catch(() => {
            if (!cancelled) markBlockedIfStillPaused(0);
          });
      });
    };
    start();
    const fallback = window.setTimeout(() => {
      if (cancelled || document.hidden) return;
      if (video.paused && video.readyState >= 1) {
        retryMutedPlayback();
        markBlockedIfStillPaused();
      }
    }, 2600);
    return () => {
      cancelled = true;
      window.clearTimeout(fallback);
    };
  }, [showVideo, retryMutedPlayback, markBlockedIfStillPaused]);

  useEffect(() => {
    if (!showVideo || reduced) return;
    let raf = 0;
    let frame = 0;
    const tick = () => {
      frame += 1;
      const now = performance.now();
      const video = videoRef.current;
      const t = video?.currentTime ?? 0;

      if (frame % 30 === 1) {
        isDesktopRef.current = window.matchMedia('(min-width: 1024px)').matches;
      }
      const isDesktop = isDesktopRef.current;

      if (video) {
        if (frame % 6 === 0 || phaseRef.current !== 'intro') {
          const nextCaption = CAPTIONS.reduce((found, cue, index) => (t >= cue.at ? index : found), -1);
          if (nextCaption !== captionIndexRef.current) {
            captionIndexRef.current = nextCaption;
            setCaptionIndex(nextCaption);
          }
        }
        const frameDelta = prevTRef.current >= 0 ? Math.min(0.1, Math.max(0, t - prevTRef.current)) : 0;
        prevTRef.current = t;
        if (phaseRef.current === 'intro' && !frozenRef.current && t + frameDelta >= FREEZE_AT) {
          frozenRef.current = true;
          freezeAtRef.current = now;
          duckRef.current(0.75, 300);
          startExit(EXIT_MS);
        }
      }

      const entranceElapsed =
        entranceFrozenRef.current ??
        (entranceStartRef.current === null ? 0 : Math.max(0, now - entranceStartRef.current));
      const exit =
        exitStartRef.current === null ? 0 : clamp01((now - exitStartRef.current) / exitDurationRef.current);
      const easedExitAll = easeInOutCubic(exit);

      const opacityIn = easeOutCubic(stage(entranceElapsed, 0, 500));
      const brightnessIn = lerp(0.9, 1, easeOutCubic(stage(entranceElapsed, 0, 650)));
      const saturateIn = lerp(0.74, 1, easeOutCubic(stage(entranceElapsed, 150, 600)));
      const contrastIn = lerp(0.94, 1, easeOutCubic(stage(entranceElapsed, 100, 700)));
      const blurIn = lerp(3.5, 0, easeOutCubic(stage(entranceElapsed, 100, 800)));
      const settleScale = lerp(1.03, 1, easeInOutQuint(stage(entranceElapsed, 0, 1400)));
      const holdPush = phaseRef.current === 'intro' ? clamp01((t - PHRASE_AT) / (FREEZE_AT - PHRASE_AT)) : frozenRef.current ? 1 : 0;
      const holdScale = 1 + (isDesktop ? 0.012 : 0.01) * holdPush;
      const exitScale = 1 + (isDesktop ? 0.032 : 0.04) * easeOutExpo(exit);
      if (video) {
        const scale = settleScale * holdScale * exitScale;
        const bellW = stage(exit, 0.15, 0.55);
        const blurExit = 6 * Math.sin(Math.PI * bellW) + 2 * bellW;
        const blur = quantize(Math.max(0, blurIn * (1 - exit) + blurExit), 0.5);
        const saturate = saturateIn * (1 - 0.68 * easeInOutCubic(stage(exit, 0.2, 0.6)));
        const brightness = brightnessIn * (1 - 0.06 * easedExitAll);
        const contrast = contrastIn * (1 + 0.08 * easeInOutCubic(stage(exit, 0.2, 0.6)));
        const opacity = opacityIn * (1 - easeInOutCubic(stage(exit, 0.25, 0.5)));
        const filter = `blur(${blur.toFixed(1)}px) saturate(${saturate.toFixed(2)}) brightness(${brightness.toFixed(2)}) contrast(${contrast.toFixed(2)})`;
        if (filter !== lastFilterRef.current) {
          video.style.filter = filter;
          lastFilterRef.current = filter;
        }
        const opacityValue = opacity.toFixed(3);
        if (opacityValue !== lastOpacityRef.current) {
          video.style.opacity = opacityValue;
          lastOpacityRef.current = opacityValue;
        }
        const transform = `translate3d(0, 0, 0) scale(${scale.toFixed(4)})`;
        if (transform !== lastTransformRef.current) {
          video.style.transform = transform;
          lastTransformRef.current = transform;
        }
        const origin = '50% 50%';
        if (origin !== lastOriginRef.current) {
          video.style.transformOrigin = origin;
          lastOriginRef.current = origin;
        }
      }

      if (handsRef.current && entranceStartRef.current !== null) {
        const handsIn = easeOutCubic(stage(entranceElapsed, 270, 630));
        const handsOut = easeOutCubic(stage(exit, 0.55, 0.4));
        handsRef.current.style.opacity = String(lerp(lerp(0.04, 0.1, handsIn), 1, handsOut));
        handsRef.current.style.transform = `translate3d(0, 0, 0) scale(${lerp(1.05, 1, easeOutCubic(stage(entranceElapsed, 270, 900)))})`;
        handsRef.current.style.filter = '';
      }

      if (theatreRef.current) {
        const theatreIn = easeOutCubic(stage(entranceElapsed, 200, 700));
        const theatreOut = 1 - easeInOutCubic(stage(exit, 0, 0.7));
        theatreRef.current.style.opacity = String(1 * theatreIn * theatreOut);
      }

      if (scrimRef.current) {
        scrimRef.current.style.opacity = String(lerp(0.12, 1, easeInOutCubic(stage(exit, 0.15, 0.6))));
      }

      if (grainRef.current) {
        const step = Math.floor(now / 100);
        if (step !== lastGrainStepRef.current) {
          lastGrainStepRef.current = step;
          const gx = ((step * 73) % 49) - 24;
          const gy = ((step * 131) % 49) - 24;
          grainRef.current.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
        }
        const spike = exit > 0.15 && exit < 0.5 ? 0.06 * Math.sin(Math.PI * ((exit - 0.15) / 0.35)) : 0;
        const grainOpacity = quantize(0.1 * opacityIn * (1 - exit) + spike, 0.01);
        if (Math.abs(grainOpacity - lastGrainOpacityRef.current) >= 0.01) {
          grainRef.current.style.opacity = String(grainOpacity);
          lastGrainOpacityRef.current = grainOpacity;
        }
      }

      if (captionRef.current) {
        const currentCaption = CAPTIONS[captionIndexRef.current];
        const nextCaption =
          captionIndexRef.current >= 0 && captionIndexRef.current < CAPTIONS.length - 1
            ? CAPTIONS[captionIndexRef.current + 1]
            : null;
        let cueOut = 0;
        if (currentCaption && nextCaption && phaseRef.current === 'intro') {
          const untilNext = nextCaption.at - t;
          if (untilNext < 0.35) cueOut = easeInCubic(clamp01(1 - Math.max(0, untilNext) / 0.35));
        }
        const capExit = easeInOutCubic(stage(exit, 0.05, 0.25));
        const captionOpacity = (1 - cueOut) * (1 - capExit);
        const captionY = -8 * cueOut - 8 * capExit;
        const captionScale = lerp(1, 0.985, cueOut) * lerp(1, 0.99, capExit);
        const captionBlur = quantize(4 * cueOut + 5 * capExit, 0.5);
        captionRef.current.style.opacity = String(captionOpacity);
        captionRef.current.style.transform = `translate3d(0, ${captionY}px, 0) scale(${captionScale})`;
        captionRef.current.style.filter = `blur(${captionBlur.toFixed(1)}px)`;
      }

      if (controlsRef.current && phaseRef.current === 'fading') {
        const controlsExit = easeOutCubic(stage(exit, 0.08, 0.3));
        controlsRef.current.style.opacity = String(1 - controlsExit);
        controlsRef.current.style.transform = `translate3d(0, ${16 * controlsExit}px, 0)`;
        controlsRef.current.style.filter = `blur(${quantize(2 * controlsExit, 0.5).toFixed(1)}px)`;
      }

      if (phaseRef.current === 'fading') {
        if (exit >= 0.5 && !restoredRef.current) {
          restoredRef.current = true;
          restoreRef.current(Math.max(200, exitDurationRef.current * 0.5));
        }
        copyChildrenRef.current.forEach((el, index) => {
          if (!el) return;
          const local = easeInOutQuint(stage(exit, 0.45 + index * 0.04, 0.28));
          el.style.opacity = String(local);
          el.style.transform = `translate3d(0, ${8 * (1 - local)}px, 0)`;
          el.style.filter = `blur(${quantize(2 * (1 - local), 0.5).toFixed(1)}px)`;
        });
      }

      if (exit >= 1 && phaseRef.current === 'fading') {
        finishIntro();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [showVideo, reduced, startExit, finishIntro]);

  const handlePlaying = () => {
    if (entranceStartRef.current === null) entranceStartRef.current = performance.now();
    setBlocked(false);
    setHasPlayed(true);
  };

  const handleCanPlay = () => {
    const video = videoRef.current;
    if (!video || phaseRef.current === 'done' || !video.paused) return;
    retryMutedPlayback();
    markBlockedIfStillPaused();
  };

  const handleTapPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    setBlocked(false);
    void video
      .play()
      .then(() => setBlocked(false))
      .catch(() => setBlocked(true));
  };

  const handleTimeUpdate = () => {
    if (loopPrimedRef.current) return;
    const video = videoRef.current;
    if (!video || video.currentTime < LOOP_PRIME_AT) return;
    loopPrimedRef.current = true;
    primeLoop();
  };

  const handlePause = () => {
    if (document.hidden || phaseRef.current !== 'intro') return;
    window.setTimeout(() => {
      const video = videoRef.current;
      if (video && video.paused && !document.hidden && phaseRef.current === 'intro') {
        retryMutedPlayback();
        markBlockedIfStillPaused();
      }
    }, 400);
  };

  const scrollToWork = () => {
    const target = document.getElementById('work');
    if (target) scrollToElement(target, Boolean(shouldReduceMotion));
  };

  const captionSize =
    captionIndex === 1
      ? 'text-[clamp(21px,5vw,27px)]'
      : captionIndex === 3
        ? 'text-[clamp(18px,4.6vw,23px)]'
        : 'text-[clamp(15px,4vw,19px)]';

  return (
    <section id="hero" ref={sectionRef} className="relative overflow-hidden">
      <div
        ref={handsRef}
        aria-hidden="true"
        style={{ transformOrigin: '51% 44%' }}
        className="absolute inset-0 z-0 will-change-[transform,opacity]"
      >
        <picture className="absolute inset-0">
          <source srcSet="/hand-left.webp" type="image/webp" />
          <img
            src="/hand-left.png"
            width={960}
            height={768}
            alt=""
            aria-hidden="true"
            className="hand-layer hand-left pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom lg:object-cover lg:object-[50%_60%]"
            loading="eager"
            decoding="async"
          />
        </picture>
        <picture className="absolute inset-0">
          <source srcSet="/hand-right.webp" type="image/webp" />
          <img
            src="/hand-right.png"
            width={960}
            height={768}
            alt=""
            aria-hidden="true"
            className="hand-layer hand-right pointer-events-none absolute inset-0 h-full w-full object-contain object-bottom lg:object-cover lg:object-[50%_60%]"
            loading="eager"
            decoding="async"
          />
        </picture>
      </div>
      {showVideo && (
        <video
          ref={setVideoRef}
          muted
          playsInline
          autoPlay
          preload="auto"
          poster="/video/saul-poster.webp"
          aria-hidden="true"
          tabIndex={-1}
          disablePictureInPicture
          disableRemotePlayback
          onPlaying={handlePlaying}
          onCanPlay={handleCanPlay}
          onTimeUpdate={handleTimeUpdate}
          onPause={handlePause}
          onEnded={() => {
            if (phaseRef.current === 'intro' || phaseRef.current === 'holding') startExit(EXIT_MS);
            else finishIntro();
          }}
          onError={finishIntro}
          style={{ transformOrigin: '50% 50%' }}
          className="pointer-events-none absolute inset-0 z-0 h-full w-full object-contain object-center opacity-0 transform-gpu [will-change:transform,opacity]"
        >
          <source src="/video/saul-intro.mp4" type="video/mp4" />
          <source src="/video/saul-intro.webm" type="video/webm" />
        </video>
      )}

      <div ref={scrimRef} className="pointer-events-none absolute inset-0 z-0">
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(var(--color-bg))_0%,rgb(var(--color-bg)/0.86)_36%,rgb(var(--color-bg)/0.18)_72%,transparent_100%)] lg:bg-[linear-gradient(90deg,rgb(var(--color-bg))_0%,rgb(var(--color-bg)/0.92)_18%,rgb(var(--color-bg)/0.62)_44%,rgb(var(--color-bg)/0.26)_60%,transparent_78%)]" />
        <div className="absolute inset-x-0 top-0 h-[4.5rem] bg-[linear-gradient(180deg,rgb(var(--color-bg))_0%,transparent_100%)] lg:h-20" />
        <div className="absolute inset-x-0 bottom-0 h-[44%] bg-[linear-gradient(0deg,rgb(var(--color-bg)/0.65)_0%,transparent_45%)] lg:h-[38%] lg:bg-[linear-gradient(0deg,rgb(var(--color-bg)/0.28)_0%,rgb(var(--color-bg)/0.28)_20%,transparent_58%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(270deg,rgb(var(--color-bg)/0.12)_0%,rgb(var(--color-bg)/0.04)_18%,transparent_34%)]" />
      </div>

      {showVideo && (
        <>
          <div
            ref={theatreRef}
            aria-hidden="true"
            className="theatre-mask pointer-events-none fixed inset-0 z-[70] bg-black opacity-0"
          />
          <div
            ref={grainRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-[32px] z-[1] opacity-0 mix-blend-soft-light [will-change:transform,opacity]"
            style={{ backgroundImage: GRAIN_BG }}
          />
        </>
      )}

      {showVideo && blocked && (
        <button
          type="button"
          onClick={handleTapPlay}
          aria-label="Play the intro film with sound"
          className="absolute inset-0 z-[5] flex items-center justify-center bg-[rgb(var(--color-bg)/0.28)] px-6 text-center"
        >
          <span className="flex min-h-11 flex-col items-center justify-center gap-1 border border-border-strong bg-surface/90 px-6 py-3 backdrop-blur-xl">
            <span className="font-mono text-label uppercase tracking-label-wide text-text-primary">Play intro</span>
            <span className="font-mono text-[10px] uppercase tracking-label-wide text-text-secondary">
              With sound · 15 seconds
            </span>
          </span>
        </button>
      )}

      <h1 ref={headingRef} tabIndex={-1} className="sr-only">
        Muhammed Haroon is an AI engineer in India building on-device memory, retrieval, and agent
        infrastructure.
      </h1>
      <p className="sr-only">Intro film caption: Check it out.</p>
      <div
        ref={copyRef}
        className={`safe-x relative z-10 mx-auto flex min-h-[92svh] w-full max-w-[72rem] flex-col justify-start pb-10 pt-24 sm:px-8 sm:pt-28 lg:min-h-[80svh] lg:justify-end lg:px-12 lg:pb-24 ${
          copyVisible ? 'visible' : 'invisible'
        }`}
      >
        <div className="max-w-[21rem] sm:max-w-[28rem]">
          <div
            ref={(el) => {
              copyChildrenRef.current[0] = el;
            }}
          >
            <MonoLabel size="sm" tracking="wide">
              AI engineer / India
            </MonoLabel>
          </div>
          <div
            ref={(el) => {
              copyChildrenRef.current[1] = el;
            }}
          >
            <p className="mt-5 flex items-center gap-3 font-mono text-label uppercase tracking-label-wide text-text-secondary">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
              Open to remote work now. In person soon.
            </p>
          </div>
          <div
            ref={(el) => {
              copyChildrenRef.current[2] = el;
            }}
          >
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <ActionLink onClick={scrollToWork} tone="accent" arrow="down" underline className="gap-3">
                Projects
              </ActionLink>
              <ActionLink href="https://github.com/haroon0x" hover="accent">
                GitHub
              </ActionLink>
              <DontClickButton />
            </div>
          </div>
          <div
            ref={(el) => {
              copyChildrenRef.current[3] = el;
            }}
          >
            <p className="mt-12 font-mono text-[11px] uppercase tracking-label-wide text-text-secondary">
              Unofficial fan intro: Better Call Saul clip. Music: Tame Impala, Let It Happen.
            </p>
          </div>
        </div>
      </div>

      {showVideo && (
        <>
          <div
            ref={captionRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-24 z-10 [will-change:transform,opacity,filter]"
          >
            {captionIndex >= 0 && (
              <div className="mx-auto flex h-14 max-w-[44rem] items-end justify-center">
                <p
                  key={captionIndex}
                  className={`safe-x bg-[rgb(var(--color-bg)/0.72)] px-3 py-2 font-medium leading-[1.3] tracking-[0.10em] text-text-primary [text-shadow:0_1px_10px_rgb(0_0_0/0.60)] ${captionSize}`}
                >
                  {CAPTIONS[captionIndex].words.map((word, wordIndex, words) => (
                    <span key={wordIndex}>
                      <span
                        className={`intro-caption-word ${word.accent ? 'text-accent' : ''}`}
                        style={{ animationDelay: `${wordIndex * 50}ms` }}
                      >
                        {word.text}
                      </span>
                      {wordIndex < words.length - 1 ? ' ' : null}
                    </span>
                  ))}
                </p>
              </div>
            )}
          </div>
          <div
            ref={controlsRef}
            className="safe-x absolute inset-x-0 bottom-0 z-10 mx-auto flex w-full max-w-[72rem] items-end justify-between gap-3 pb-5 [will-change:transform,opacity]"
          >
            <p className="hidden font-mono text-[10px] uppercase tracking-label-wide text-text-secondary sm:block">
              A 15 second film
            </p>
            <div className="flex items-center gap-2 sm:gap-3">
              <ControlChip
                onClick={() => startExit(SKIP_EXIT_MS)}
                onPointerDown={(event) => event.stopPropagation()}
                aria-label="Skip intro"
              >
                Skip intro
              </ControlChip>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
