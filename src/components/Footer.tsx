import { Github, Linkedin } from 'lucide-react';
import { XIcon } from './icons/XIcon';
import DitherField from './DitherField';
import VisitorCounter from './VisitorCounter';
import { IconButton, MonoLabel, Section } from '../ds';

const socialLinks = [
  { name: 'GitHub', icon: Github, url: 'https://github.com/haroon0x' },
  { name: 'LinkedIn', icon: Linkedin, url: 'https://linkedin.com/in/muhammed-haroon-0399962b8' },
  { name: 'X', icon: XIcon, url: 'https://x.com/skywalkerr0x' },
];

export default function Footer() {
  return (
    <footer id="contact" className="dither-ground border-t border-border bg-surface">
      <div className="border-b border-border">
        <div className="h-[clamp(5rem,9vw,8rem)]">
          <DitherField scene="bloom" palette="mono" pixelSize={3} speed={0.9} levels={4} />
        </div>
        <div className="h-[clamp(7rem,14vw,12rem)] bg-background">
          <DitherField scene="stars" palette="mono" pixelSize={3} speed={1.2} levels={3} />
        </div>
      </div>
      <div className="mx-auto w-full max-w-[72rem]">
        <Section as="div" className="py-14 sm:py-20 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
          <div className="min-w-0">
            <MonoLabel as="p" tracking="wide">
              Contact
            </MonoLabel>
            <a
              href="mailto:haroonbmc0@gmail.com"
              className="mt-4 block w-fit max-w-full break-words font-heading text-[clamp(1.5rem,4vw,3.25rem)] font-medium leading-[1.05] tracking-[-0.045em] text-text-primary underline decoration-border-strong decoration-1 underline-offset-[0.18em] transition-colors duration-150 hover:text-accent hover:decoration-accent"
            >
              haroonbmc0@gmail.com
            </a>
            <p className="mt-4 max-w-sm text-sm leading-6 text-text-secondary">
              Open to remote work now. In person soon.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {socialLinks.map((social) => (
              <IconButton
                key={social.name}
                href={social.url}
                rel="me noopener noreferrer"
                aria-label={social.name}
                lift
                className="text-text-secondary"
              >
                <social.icon className="h-4 w-4" />
              </IconButton>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-5 font-mono text-label uppercase tracking-label-wide text-text-muted sm:mt-16 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} Muhammed Haroon</span>
          <VisitorCounter />
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="self-start transition-[color,transform] duration-150 hover:text-text-primary active:scale-[0.97] sm:justify-self-end"
          >
            Back to top ↑
          </button>
        </div>
        </Section>
      </div>
    </footer>
  );
}
