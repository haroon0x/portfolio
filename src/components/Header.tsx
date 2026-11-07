import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DitherField from './DitherField';
import ThemeToggle from './ThemeToggle';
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
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 16);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    <header ref={headerRef} className={`fixed inset-x-0 top-0 z-50 border-b transition-all duration-300 ${isScrolled ? 'border-border bg-background/90 shadow-header backdrop-blur-xl' : 'border-transparent bg-background/0'}`}>
      <Section as="nav" aria-label="Primary navigation" className="flex h-20 items-center justify-between lg:h-24">
        <div className="flex items-center gap-4 lg:gap-6">
          <button
            type="button"
            onClick={() => scrollToSection('hero')}
            className="group flex min-h-11 items-center gap-3 text-left transition-transform duration-150 active:scale-[0.97]"
            aria-label="Go to top"
          >
            <MonoLabel size="xs" tracking="widest" tone="secondary" className="transition-colors group-hover:text-text-primary">
              Muhammed Haroon
            </MonoLabel>
          </button>
        </div>

        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const isActive = location.pathname === '/' && activeSection === item.id;
            const hashActive = location.pathname === '/' && location.hash === `#${item.id}`;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                aria-current={isActive || hashActive ? 'true' : undefined}
                className={`relative min-h-11 px-4 font-mono text-label-xs uppercase tracking-label-wide transition-[color,transform] duration-150 hover:text-text-primary active:scale-[0.97] ${isActive || hashActive ? 'text-text-primary' : 'text-text-secondary'}`}
              >
                {item.label}
                {(isActive || hashActive) && (
                  <span aria-hidden="true" className="absolute inset-x-4 bottom-1 h-px bg-accent" />
                )}
              </button>
            );
          })}
          <Link
            to="/pull-requests"
            aria-current={location.pathname === '/pull-requests' ? 'page' : undefined}
            className="group relative ml-1 flex min-h-11 items-center gap-2.5 overflow-hidden border border-border-strong px-4 font-mono text-label-xs uppercase tracking-label-wide text-text-primary transition-[border-color,transform] duration-150 hover:border-accent active:scale-[0.97]"
          >
            <span aria-hidden="true" className="pr-field pointer-events-none absolute inset-0 opacity-60 transition-opacity duration-300 group-hover:opacity-85">
              <DitherField scene="plasma" palette="accent" pixelSize={4} levels={2} speed={1.6} scale={2.6} fps={30} />
            </span>
            <PixelPullRequestIcon className="relative h-[18px] w-[18px] text-accent" />
            <span className="relative">Pull requests</span>
          </Link>
          <ControlChip href="mailto:haroonbmc0@gmail.com" hover="primary" className="ml-3 px-5 text-label-xs tracking-label-wide">
            Let&apos;s talk ↗
          </ControlChip>
          <div className="ml-2">
            <ThemeToggle />
          </div>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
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
            <nav aria-label="Mobile navigation" className="mx-auto flex max-w-[96rem] flex-col">
              {navItems.map((item) => {
                const isActive = location.pathname === '/' && activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className="flex min-h-14 items-center justify-between border-b border-border font-mono text-label-lg uppercase tracking-label-wide text-text-primary transition-[color,transform] duration-150 active:scale-[0.97]"
                  >
                    {item.label}
                    <span className="text-accent">{isActive ? '•' : '↘'}</span>
                  </button>
                );
              })}
              <Link
                to="/pull-requests"
                aria-current={location.pathname === '/pull-requests' ? 'page' : undefined}
                onClick={() => setIsMenuOpen(false)}
                className="flex min-h-14 items-center justify-between border-b border-border font-mono text-label-lg uppercase tracking-label-wide text-text-primary transition-[color,transform] duration-150 active:scale-[0.97]"
              >
                <span className="flex items-center gap-3">
                  <PixelPullRequestIcon className="h-4 w-4 text-accent" />
                  Pull requests
                </span>
                <span className="text-accent">↗</span>
              </Link>
              <a
                href="mailto:haroonbmc0@gmail.com"
                onClick={() => setIsMenuOpen(false)}
                className="mt-6 flex min-h-12 items-center justify-center rounded-control bg-accent px-5 font-mono text-label-lg uppercase tracking-label-wide text-accent-foreground transition-transform duration-150 active:scale-[0.97]"
              >
                Let&apos;s talk ↗
              </a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
