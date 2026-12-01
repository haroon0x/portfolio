import { ArrowUpRight } from 'lucide-react';
import { ActionLink, Heading, MonoLabel, Reveal, Section, Text } from '../ds';

interface Project {
  title: string;
  description: string;
  stack: string[];
  href: string;
}

const projects: Project[] = [
  {
    title: 'Wake AI',
    description: 'Private, searchable AI memory for Android.',
    stack: ['Kotlin', 'Jetpack Compose', 'Gemma'],
    href: 'https://github.com/haroon0x/Wake-ai',
  },
  {
    title: 'Zyquor',
    description: 'A local-first X posting assistant with grounded drafts and a review queue.',
    stack: ['Rust', 'TypeScript', 'SQLite'],
    href: 'https://github.com/haroon0x/zyquor',
  },
  {
    title: 'DeadDrop',
    description: 'A local-first coding task inbox reachable from anywhere.',
    stack: ['Go', 'FastAPI', 'PostgreSQL'],
    href: 'https://deaddrop-dpk8.onrender.com/',
  },
  {
    title: 'Herald',
    description: 'A local-first communication agent that sends only after explicit approval.',
    stack: ['Rust', 'SQLite', 'SMTP / IMAP'],
    href: 'https://github.com/haroon0x/herald',
  },
  {
    title: 'Notice AI',
    description: 'Evidence-first audits of how machines read public pages.',
    stack: ['TypeScript', 'Playwright', 'LLMs'],
    href: 'https://noticeai.dev',
  },
  {
    title: 'OutSync',
    description: 'Reliable database event delivery through the transactional outbox pattern.',
    stack: ['FastAPI', 'Kafka', 'PostgreSQL'],
    href: 'https://github.com/haroon0x/OutSync',
  },
  {
    title: 'neighbourd',
    description: 'LAN discovery and pairing for local AI agents. No broker, no cloud.',
    stack: ['Go', 'mDNS', 'MCP'],
    href: 'https://github.com/haroon0x/neighbourd',
  },
  {
    title: 'Meeting Scheduling Agent',
    description: 'Local scheduling agent that books real Google Calendar events.',
    stack: ['Python', 'Google Calendar', 'OpenRouter'],
    href: 'https://github.com/haroon0x/brace-scheduling-agent',
  },
  {
    title: 'Notion Agent Bridge',
    description: 'A Chrome sidepanel that lets a local agent edit Notion pages.',
    stack: ['Python', 'Chrome Extension', 'opencode'],
    href: 'https://github.com/haroon0x/notion-agent-bridge',
  },
  {
    title: 'Containerized Agent',
    description: 'Natural-language tasks in isolated containers.',
    stack: ['Docker', 'FastAPI', 'Python'],
    href: 'https://github.com/haroon0x/Containerized-agent',
  },
  {
    title: 'CrawlWise',
    description: 'Structured extraction across thousands of domains.',
    stack: ['TypeScript', 'React', 'AI/ML'],
    href: 'https://crawlwise.netlify.app/',
  },
  {
    title: 'PromoAgent',
    description: 'Community outreach, written and shipped by agents.',
    stack: ['Python', 'LangGraph', 'Marketing'],
    href: 'https://promoagent.onrender.com/',
  },
  {
    title: 'Percolation Hypotheses',
    description: 'Hypothesis generation for computational research.',
    stack: ['Python', 'NLP', 'Research'],
    href: 'https://percolation-hypotheses.onrender.com/',
  },
  {
    title: 'Neural Network From Scratch',
    description: 'Deep learning fundamentals from first principles.',
    stack: ['Python', 'ML Fundamentals'],
    href: 'https://github.com/haroon0x/NNFromScratch',
  },
];

export default function Work() {
  return (
    <>
      <Section id="work" className="scroll-mt-24 py-20 sm:py-28 lg:py-36">
        <Reveal amount={0.35} className="mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-14">
          <Heading level={2} size="heading" uppercase className="tracking-[-0.06em]">
            Projects
          </Heading>
          <MonoLabel numeric>{String(projects.length).padStart(2, '0')} projects</MonoLabel>
        </Reveal>

        <Reveal amount={0.1} className="grid gap-x-12 gap-y-12 sm:grid-cols-2 lg:gap-x-20 lg:gap-y-16">
          {projects.map((project, index) => (
            <a
              key={project.href}
              href={project.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex min-w-0 flex-col"
            >
              <div className="flex items-center justify-between gap-4">
                <MonoLabel size="sm" tracking="tight" numeric>
                  {String(index + 1).padStart(2, '0')}
                </MonoLabel>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-4 w-4 text-text-muted transition-colors duration-150 group-hover:text-accent"
                />
              </div>

              <h3 className="mt-8 text-[clamp(1.6rem,2.4vw,2.2rem)] font-medium leading-[1.05] tracking-[-0.04em] text-text-primary transition-colors duration-150 group-hover:text-accent">
                {project.title}
              </h3>
              <Text size="sm" tone="secondary" className="mt-2 max-w-md">
                {project.description}
              </Text>
              <MonoLabel as="p" size="xs" tracking="tight" className="mt-4">
                {project.stack.join(' / ')}
              </MonoLabel>
            </a>
          ))}
        </Reveal>
      </Section>

      <Section id="about" aria-label="About" className="scroll-mt-24 pb-24 sm:pb-32 lg:pb-40">
        <div className="grid gap-10 border-t border-border pt-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16 lg:pt-14">
          <div>
            <Heading level={2} size="heading" uppercase className="max-w-md tracking-[-0.06em]">
              Under the <span className="text-text-muted">demo.</span>
            </Heading>
          </div>

          <div>
            <Text size="lead" className="max-w-xl">
              I build what sits under the product: memory, retrieval, and tool calls.
            </Text>

            <dl className="mt-9 border-t border-border">
              <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-border py-3.5">
                <dt className="text-sm text-text-primary">
                  AI Engineer <span className="text-text-muted">/ Brace</span>
                </dt>
                <dd className="font-mono text-label uppercase tracking-label-tight text-text-muted">2026</dd>
              </div>
              <div className="grid grid-cols-[1fr_auto] gap-4 border-b border-border py-3.5">
                <dt className="text-sm text-text-primary">
                  AI Solutions Intern <span className="text-text-muted">/ Alchemyst AI</span>
                </dt>
                <dd className="font-mono text-label uppercase tracking-label-tight text-text-muted">2025</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
              <ActionLink
                href="https://drive.google.com/file/d/149ruPOd_Mi8v53TbwwFXum6EfYQrNk4h/view"
                hover="accent"
              >
                Résumé
              </ActionLink>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
