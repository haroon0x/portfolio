import { useReducedMotion } from 'framer-motion';
import { Github, Linkedin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { XIcon } from './icons/XIcon';
import DitherField from './DitherField';
import CopyEmailButton, { CONTACT_EMAIL } from './CopyEmailButton';
import VisitorCounter from './VisitorCounter';
import { IconButton, MonoLabel, Section } from '../ds';
import { scrollToY } from '../lib/scroll';

const socialLinks = [
  { name: 'GitHub', icon: Github, url: 'https://github.com/haroon0x' },
  { name: 'LinkedIn', icon: Linkedin, url: 'https://linkedin.com/in/muhammed-haroon-0399962b8' },
  { name: 'X', icon: XIcon, url: 'https://x.com/haroon0x' },
];

export default function Footer() {
  const shouldReduceMotion = useReducedMotion();

  return (
    <footer id="contact" className="dither-ground relative border-t border-border bg-surface">
      <div className="mx-auto w-full max-w-[72rem]">
        <Section as="div" className="relative py-10 sm:py-14 lg:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-44 opacity-70 [mask-image:linear-gradient(180deg,black_0%,transparent_100%)]"
          >
            <DitherField scene="stars" palette="mono" pixelSize={3} speed={1.2} levels={3} fps={30} />
          </div>

          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="min-w-0">
              <MonoLabel as="p" tracking="wide">
                Contact
              </MonoLabel>
              <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="block w-fit max-w-full break-words font-heading text-[clamp(1.75rem,5.5vw,4.25rem)] font-medium leading-[1.05] tracking-[-0.045em] text-text-primary underline decoration-border-strong decoration-2 underline-offset-[0.18em] transition-[color,text-decoration-color,transform] duration-200 hover:-translate-y-0.5 hover:text-accent hover:decoration-accent hover:underline-offset-[0.1em] focus-visible:text-accent focus-visible:decoration-accent"
                >
                  {CONTACT_EMAIL}
                </a>
                <CopyEmailButton />
              </div>
              <p className="mt-4 max-w-sm text-sm leading-6 text-text-secondary">
                Open to remote work now. In person soon.
              </p>
            </div>

            <div className="flex flex-col gap-6 lg:items-end">
              <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-1 lg:justify-end">
                <Link
                  to="/#work"
                  className="inline-flex min-h-11 items-center font-mono text-label uppercase tracking-label text-text-secondary transition-colors duration-fast hover:text-accent"
                >
                  Work
                </Link>
                <Link
                  to="/pull-requests"
                  className="inline-flex min-h-11 items-center font-mono text-label uppercase tracking-label text-text-secondary transition-colors duration-fast hover:text-accent"
                >
                  Open source
                </Link>
                <Link
                  to="/blog"
                  className="inline-flex min-h-11 items-center font-mono text-label uppercase tracking-label text-text-secondary transition-colors duration-fast hover:text-accent"
                >
                  Writing
                </Link>
              </nav>

              <div className="flex items-center gap-3">
                {socialLinks.map((social) => (
                  <IconButton
                    key={social.name}
                    href={social.url}
                    rel="me noopener noreferrer"
                    aria-label={social.name}
                    lift
                  >
                    <social.icon className="h-4 w-4" />
                  </IconButton>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-border pt-5 font-mono text-label uppercase tracking-label-wide text-text-muted sm:mt-16 sm:grid sm:grid-cols-[1fr_auto]">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <span>© {new Date().getFullYear()} Muhammed Haroon</span>
              <VisitorCounter />
            </div>

            <button
              type="button"
              onClick={() => scrollToY(0, Boolean(shouldReduceMotion))}
              className="min-h-11 justify-self-end px-2 transition-[color,transform] duration-fast ease-snap hover:text-text-primary active:scale-[0.97]"
            >
              Back to top ↑
            </button>
          </div>
        </Section>
      </div>
    </footer>
  );
}
