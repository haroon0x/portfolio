import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DitherField from './DitherField';
import { PixelPullRequestIcon } from './icons/PixelPullRequestIcon';
import { ControlChip, MonoLabel, Section } from '../ds';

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

  useMotionValueEvent(scrollY, 'change', (value) => {
    const next = value > 16;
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

  useEffect(() => {
    if (!isMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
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
      document.getElementById(id)?.scrollIntoView({
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
      navigate({ pathname: '/', hash: `#${id}` }, { replace: true });
      return;
    }

    navigate({ pathname: '/', hash: `#${id}` });
  };

  return (
    <header
      ref={headerRef}
      className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${
        isScrolled ? 'border-border bg-background/90 shadow-header backdrop-blur-xl' : 'border-transparent bg-background/0'
      }`}
    >
      <div className="mx-auto w-full max-w-[72rem]">
        <Section as="nav" aria-label="Primary navigation" className="flex h-[4.5rem] items-center justify-between lg:h-20">
        <button
          type="button"
          onClick={() => scrollToSection('hero')}
          className="group flex min-h-11 items-center gap-3 text-left transition-transform duration-150 active:scale-[0.97]"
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
              aria-current={activeSection === item.id ? 'true' : undefined}
              className={`min-h-11 px-4 font-mono text-label uppercase tracking-label-wide transition-[color,transform] duration-150 hover:text-text-primary active:scale-[0.97] ${
                activeSection === item.id ? 'text-text-primary' : 'text-text-secondary'
              }`}
            >
              {item.label}
            </button>
          ))}
          <Link
            to="/pull-requests"
            aria-current={isArchive ? 'page' : undefined}
            className={`group relative ml-1 flex min-h-11 items-center gap-2.5 overflow-hidden border border-border-strong px-4 font-mono text-label uppercase tracking-label-wide transition-[border-color,color,transform] duration-150 hover:border-accent active:scale-[0.97] ${
              isArchive ? 'border-accent text-text-primary' : 'text-text-secondary'
            }`}
          >
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-25 group-focus-visible:opacity-25">
              <DitherField scene="plasma" palette="accent" pixelSize={4} levels={2} speed={1.6} scale={2.6} />
            </span>
            <PixelPullRequestIcon className="relative h-4 w-4 text-accent" />
            <span className="relative">Open source</span>
          </Link>
          <div className="mx-4 h-5 w-px bg-border" aria-hidden="true" />
          <ControlChip
            href="mailto:haroonbmc0@gmail.com"
            hover="primary"
            className="ml-2 px-4 text-label tracking-label-wide"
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
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
        </Section>
      </div>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-nav"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2 }}
            className="border-t border-border bg-surface-strong/95 px-4 py-6 shadow-header backdrop-blur-xl md:hidden"
          >
            <nav aria-label="Mobile navigation" className="mx-auto flex max-w-[72rem] flex-col">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollToSection(item.id)}
                  className="flex min-h-14 items-center justify-between border-b border-border font-mono text-label-lg uppercase tracking-label-wide text-text-primary transition-[color,transform] duration-150 active:scale-[0.97]"
                >
                  {item.label}
                  <span className="text-accent" aria-hidden="true">
                    ↘
                  </span>
                </button>
              ))}
              <Link
                to="/pull-requests"
                aria-current={location.pathname === '/pull-requests' ? 'page' : undefined}
                onClick={() => setIsMenuOpen(false)}
                aria-current={isArchive ? 'page' : undefined}
                className="flex min-h-14 items-center justify-between border-b border-border font-mono text-label-lg uppercase tracking-label-wide text-text-primary transition-[color,transform] duration-150 active:scale-[0.97]"
              >
                <span className="flex items-center gap-3">
                  <PixelPullRequestIcon className="h-4 w-4 text-accent" />
                  Open source
                </span>
                <span className="text-accent" aria-hidden="true">
                  ↗
                </span>
              </Link>
              <a
                href="mailto:haroonbmc0@gmail.com"
                onClick={() => setIsMenuOpen(false)}
                className="mt-6 flex min-h-12 items-center justify-center rounded-control bg-accent px-5 font-mono text-label-lg uppercase tracking-label-wide text-accent-foreground transition-transform duration-150 active:scale-[0.97]"
              >
                Email ↗
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
