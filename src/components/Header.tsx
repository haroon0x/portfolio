import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { FileText, Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DitherField from './DitherField';
import CopyEmailButton from './CopyEmailButton';
import { PixelPullRequestIcon } from './icons/PixelPullRequestIcon';
import { ControlChip, MonoLabel, Section } from '../ds';
import { scrollToElement } from '../lib/scroll';

const navItems = [
  { label: 'Work', id: 'work' },
  { label: 'About', id: 'about' },
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const shouldReduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const isArchive = location.pathname === '/pull-requests';
  const isWriting = location.pathname === '/blog' || location.pathname.startsWith('/blog/');
  const isNavActive = (id: string) =>
    activeSection === id || (id === 'work' && location.pathname.startsWith('/work/'));

  useMotionValueEvent(scrollY, 'change', (value) => {
    const next = value > 16 ? true : value < 8 ? false : isScrolled;
    setIsScrolled((current) => (current === next ? current : next));
  });

  useEffect(() => {
    if (location.pathname !== '/') {
      setActiveSection(null);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    );
    for (const item of navItems) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [location.pathname]);

  const wasMenuOpenRef = useRef(false);

  useEffect(() => {
    if (isMenuOpen) {
      wasMenuOpenRef.current = true;
      const firstItem = headerRef.current?.querySelector<HTMLElement>('#mobile-nav button, #mobile-nav a');
      firstItem?.focus({ preventScroll: true });
      return;
    }
    if (wasMenuOpenRef.current) {
      wasMenuOpenRef.current = false;
      if (document.activeElement === document.body) {
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    }
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key === 'Tab' && headerRef.current) {
        const focusables = [...headerRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]')].filter(
          (el) => el.offsetParent !== null || el === document.activeElement,
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isMenuOpen]);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, location.hash]);

  const scrollToSection = (id: string) => {
    setIsMenuOpen(false);

    if (location.pathname === '/') {
      const target = document.getElementById(id);
      if (target) {
        scrollToElement(target, Boolean(shouldReduceMotion));
        const heading = target.querySelector<HTMLElement>('h1, h2');
        if (heading) {
          if (!heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
          heading.focus({ preventScroll: true });
        }
      }
      navigate({ pathname: '/', hash: `#${id}` }, { replace: true });
      return;
    }

    navigate({ pathname: '/', hash: `#${id}` });
  };

  const menuContainerVariants = {
    enter: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.28,
        ease: [0.22, 1, 0.36, 1] as const,
        staggerChildren: 0.05,
        delayChildren: 0.04,
      },
    },
    exit: {
      opacity: 0,
      y: -8,
      transition: { duration: shouldReduceMotion ? 0 : 0.14, ease: [0.4, 0, 1, 1] as const },
    },
  };

  const menuItemVariants = {
    hidden: { opacity: 0, y: 10 },
    enter: {
      opacity: 1,
      y: 0,
      transition: { duration: shouldReduceMotion ? 0 : 0.24, ease: 'easeOut' as const },
    },
  };

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color,box-shadow,backdrop-filter] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        isScrolled ? 'border-border bg-background/90 shadow-header backdrop-blur-xl' : 'border-transparent bg-background/0'
      }`}
    >
      <div className="mx-auto w-full max-w-[72rem]">
        <Section as="nav" aria-label="Primary navigation" className="flex h-[4.5rem] items-center justify-between lg:h-20">
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="group flex min-h-11 items-center gap-3 text-left transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px active:scale-[0.98]"
          aria-label="Go to top"
        >
          <MonoLabel
            size="sm"
            tracking="wide"
            tone="secondary"
            className="transition-colors group-hover:text-text-primary"
          >
            Muhammed Haroon
          </MonoLabel>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              aria-current={isNavActive(item.id) ? 'true' : undefined}
              className={`group relative inline-flex min-h-11 items-center px-3 font-mono text-label uppercase tracking-label-wide transition-[color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:text-text-primary active:scale-[0.98] lg:px-4 ${
                isNavActive(item.id) ? 'text-text-primary' : 'text-text-secondary'
              }`}
            >
              {item.label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-3 bottom-1 h-px origin-left bg-accent transition-transform duration-300 ease-snap lg:inset-x-4 ${
                  isNavActive(item.id) ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100'
                }`}
              />
            </button>
          ))}
          <Link
            to="/blog"
            aria-current={isWriting ? 'page' : undefined}
            className={`group relative inline-flex min-h-11 items-center px-3 font-mono text-label uppercase tracking-label-wide transition-[color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-px hover:text-text-primary active:scale-[0.98] lg:px-4 ${
              isWriting ? 'text-text-primary' : 'text-text-secondary'
            }`}
          >
            Writing
            <span
              aria-hidden="true"
              className={`absolute inset-x-3 bottom-1 h-px origin-left bg-accent transition-transform duration-300 ease-snap lg:inset-x-4 ${
                isWriting ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100 group-focus-visible:scale-x-100'
              }`}
            />
          </Link>
          <Link
            to="/pull-requests"
            aria-current={isArchive ? 'page' : undefined}
            className={`group relative ml-1 flex min-h-11 items-center gap-2.5 overflow-hidden border border-border-strong px-3 font-mono text-label uppercase tracking-label-wide transition-[border-color,color,transform] duration-500 hover:border-accent active:scale-[0.98] lg:px-4 ${
              isArchive ? 'border-accent text-text-primary' : 'text-text-secondary'
            }`}
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 scale-100 opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:scale-105 group-hover:opacity-30 group-focus-visible:scale-105 group-focus-visible:opacity-30">
              <DitherField scene="plasma" palette="accent" pixelSize={4} levels={2} speed={1.6} scale={2.6} />
            </span>
            <PixelPullRequestIcon className="relative h-4 w-4 text-accent" />
            <span className="relative">Open source</span>
          </Link>
          <div className="mx-2 h-5 w-px bg-border lg:mx-4" aria-hidden="true" />
          <ControlChip
            href="mailto:haroonbmc0@gmail.com"
            hover="primary"
            className="ml-1 px-3 text-label tracking-label-wide lg:ml-2 lg:px-4"
          >
            Email ↗
          </ControlChip>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setIsMenuOpen((open) => !open)}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            className="flex h-11 w-11 items-center justify-center rounded-control border border-border text-text-primary transition-transform duration-150 active:scale-[0.97]"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={isMenuOpen ? 'close' : 'open'}
                initial={shouldReduceMotion ? false : { rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={shouldReduceMotion ? { duration: 0 } : { rotate: 90, opacity: 0 }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.18 }}
                className="flex"
              >
                {isMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
        </Section>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-nav"
            variants={menuContainerVariants}
            initial="exit"
            animate="enter"
            exit="exit"
            className="max-h-[calc(100svh-4.5rem)] overflow-y-auto overscroll-contain border-t border-border bg-surface-strong/95 px-4 py-6 shadow-header backdrop-blur-xl md:hidden"
          >
            <nav aria-label="Mobile navigation" className="mx-auto flex max-w-[72rem] flex-col">
              {navItems.map((item) => (
                <motion.div key={item.id} variants={menuItemVariants}>
                  <button
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className="flex min-h-14 w-full items-center justify-between border-b border-border font-mono text-label-lg uppercase tracking-label-wide text-text-primary transition-[color,transform] duration-fast ease-snap active:scale-[0.98]"
                  >
                    {item.label}
                    <span className="text-accent" aria-hidden="true">
                      ↘
                    </span>
                  </button>
                </motion.div>
              ))}
              <motion.div variants={menuItemVariants}>
                <Link
                  to="/blog"
                  aria-current={isWriting ? 'page' : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className={`flex min-h-14 items-center justify-between border-b border-border font-mono text-label-lg uppercase tracking-label-wide transition-[color,transform] duration-fast ease-snap active:scale-[0.98] ${
                    isWriting ? 'text-accent' : 'text-text-primary'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <FileText className="h-4 w-4 text-accent" aria-hidden="true" />
                    Writing
                  </span>
                  <span className="text-accent" aria-hidden="true">
                    ↗
                  </span>
                </Link>
              </motion.div>
              <motion.div variants={menuItemVariants}>
                <Link
                  to="/pull-requests"
                  aria-current={isArchive ? 'page' : undefined}
                  onClick={() => setIsMenuOpen(false)}
                  className="flex min-h-14 items-center justify-between border-b border-border font-mono text-label-lg uppercase tracking-label-wide text-text-primary transition-[color,transform] duration-fast ease-snap active:scale-[0.98]"
                >
                  <span className="flex items-center gap-3">
                    <PixelPullRequestIcon className="h-4 w-4 text-accent" />
                    Open source
                  </span>
                  <span className="text-accent" aria-hidden="true">
                    ↗
                  </span>
                </Link>
              </motion.div>
              <motion.div variants={menuItemVariants} className="mt-6 flex flex-col gap-2">
                <a
                  href="mailto:haroonbmc0@gmail.com"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex min-h-12 items-center justify-center rounded-control bg-accent px-5 font-mono text-label-lg uppercase tracking-label-wide text-accent-foreground transition-transform duration-fast ease-snap active:scale-[0.98]"
                >
                  Email ↗
                </a>
                <CopyEmailButton size="md" />
              </motion.div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
