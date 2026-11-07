import { Github, Linkedin } from 'lucide-react';
import { XIcon } from './icons/XIcon';
import DitherField from './DitherField';
import VisitorCounter from './VisitorCounter';
import { ActionLink, Heading, IconButton, Section, Text } from '../ds';

const socialLinks = [
  { name: 'GitHub', icon: Github, url: 'https://github.com/haroon0x' },
  { name: 'LinkedIn', icon: Linkedin, url: 'https://linkedin.com/in/muhammed-haroon-0399962b8' },
  { name: 'X', icon: XIcon, url: 'https://x.com/skywalkerr0x' },
];

export default function Footer() {
  return (
    <footer id="contact" className="border-t border-border bg-surface">
      <div className="border-b border-border">
        <div className="h-[clamp(7rem,14vw,12rem)] bg-background">
          <DitherField scene="stars" palette="mono" pixelSize={3} speed={1.2} levels={3} fps={30} />
        </div>
      </div>
      <Section as="div" className="py-16 sm:py-24 lg:py-28">
        <div>
          <Heading level={2} size="display" className="max-w-5xl">
            Have something ambitious in mind?
          </Heading>
          <Text size="lead" tone="secondary" className="mt-6 max-w-2xl">
            Product engineering, AI systems, and open-source collaboration —
            tell me what you&apos;re building and I&apos;ll reply.
          </Text>
          <div className="mt-10 flex flex-wrap items-center justify-between gap-x-12 gap-y-8">
            <ActionLink
              href="mailto:haroonbmc0@gmail.com"
              external={false}
              size="lg"
              tone="accent"
              underline
              className="min-h-14 gap-4"
            >
              haroonbmc0@gmail.com
            </ActionLink>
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
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-border pt-6 font-mono text-label uppercase tracking-label-wide text-text-muted sm:mt-20 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center">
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
    </footer>
  );
}
