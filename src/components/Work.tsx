import { ArrowUpRight } from 'lucide-react';
import { ActionLink, DetailItem, DetailList, Heading, MonoLabel, Reveal, Section, Text } from '../ds';
import { SquiggleDoodle, ArcArrowDoodle, DotDoodle } from './Doodles';

interface Project {
  title: string;
  description: string;
  tags: string[];
  github: string;
  link?: string;
}

interface FeaturedProject extends Project {
  problem: string;
  system: string;
  proof: string[];
  flow: string[];
}

const featuredProjects: FeaturedProject[] = [
  {
    title: 'Wake AI',
    description: 'Private, searchable AI memory built for Android.',
    problem: 'Useful information is scattered across notifications, screens, apps, and conversations, then becomes difficult to retrieve when only its meaning is remembered.',
    system: 'Wake captures text on device, stores it in Room, combines FTS keyword retrieval with local embeddings, and grounds answers in cited memories using an on-device or user-selected cloud model.',
    proof: ['On-device text and embeddings', 'Hybrid semantic and keyword retrieval', 'Cited answers with approval-gated actions'],
    flow: ['Capture on device', 'Room · FTS · embeddings', 'Hybrid retrieval', 'Cited answers'],
    tags: ['Kotlin', 'Jetpack Compose', 'Gemma'],
    github: 'https://github.com/haroon0x/Wake-ai',
  },
  {
    title: 'DeadDrop',
    description: 'A local-first coding task inbox reachable from anywhere.',
    problem: 'Remote task handoff should not require exposing a developer machine, local repositories, or credentials to a hosted service.',
    system: 'A hosted FastAPI inbox queues work while an authenticated Go worker polls outbound, runs the configured local agent, and returns logs, status, summary, and git diff.',
    proof: ['Outbound-only local worker', 'Token-separated owner and worker access', 'Human-reviewed diff receipts'],
    flow: ['Browser inbox', 'FastAPI queue', 'Go worker (outbound)', 'Local agent → diff'],
    tags: ['Go', 'FastAPI', 'PostgreSQL'],
    github: 'https://github.com/haroon0x/DeadDrop',
    link: 'https://deaddrop-dpk8.onrender.com/',
  },
  {
    title: 'OutSync',
    description: 'Reliable database event delivery through the transactional outbox pattern.',
    problem: 'Writing business data and publishing its event separately creates a failure window where state changes can reach the database but never reach the queue.',
    system: 'The application writes business data and an outbox record in one transaction; an asynchronous worker then publishes pending events to Kafka and marks them processed.',
    proof: ['Transactional outbox', 'Asynchronous polling worker', 'Containerized Kafka and PostgreSQL stack'],
    flow: ['App transaction', 'Outbox record', 'Polling worker', 'Kafka → processed'],
    tags: ['FastAPI', 'Kafka', 'PostgreSQL'],
    github: 'https://github.com/haroon0x/OutSync',
  },
  {
    title: 'Herald',
    description: 'A local-first communication agent that sends only after explicit approval.',
    problem: 'A communication agent with your account is a program that can speak as you. If the model can touch the provider directly, every send is a trust violation.',
    system: 'Herald keeps authority in Rust: the model emits a typed ActionPlan and never touches a provider, a rules router and small local classifier do the planning, and every send becomes a pending approval with body and SHA-256 that only `herald approve` can send.',
    proof: ['Approval with body + SHA-256 before every send', 'Idempotent writes with audit log', 'Local model planning, no cloud inference'],
    flow: ['Read providers locally', 'Draft with local model', 'Pending approval (hash)', 'Approve → send'],
    tags: ['Rust', 'SQLite', 'SMTP / IMAP'],
    github: 'https://github.com/haroon0x/herald',
  },
  {
    title: 'Zyquor',
    description: 'A local-first X posting assistant with grounded drafts and a review queue.',
    problem: 'Posting well is the hard part. Most AI social tools write generic filler, decide what to post for you, and automate engagement.',
    system: 'Zyquor reverses that: the LLM writes candidate text only, deterministic quality rules reject slop, every draft lands in a review queue, and a worker posts approved jobs through a dedicated Chrome profile.',
    proof: ['LLM writes candidates only, never browses or schedules', 'Deterministic quality rules over LLM opinion', 'Review queue gates every publish'],
    flow: ['Idea / source item', 'Grounded candidates', 'Review queue → approve', 'Worker → Chrome profile → post'],
    tags: ['Rust', 'TypeScript', 'SQLite'],
    github: 'https://github.com/haroon0x/zyquor',
  },
];

const archiveProjects: Project[] = [
  {
    title: 'Containerized Agent',
    description: 'Natural-language shell and Python task execution in isolated Docker environments.',
    tags: ['Docker', 'FastAPI', 'Python'],
    github: 'https://github.com/haroon0x/Containerized-agent',
  },
  {
    title: 'CrawlWise',
    description: 'High-performance crawling and structured extraction across thousands of domains.',
    tags: ['TypeScript', 'React', 'AI/ML'],
    github: 'https://github.com/haroon0x/CrawlWise',
    link: 'https://crawlwise.netlify.app/',
  },
  {
    title: 'PromoAgent',
    description: 'Autonomous community outreach with tailored, high-engagement content.',
    tags: ['Python', 'LangGraph', 'Marketing'],
    github: 'https://github.com/haroon0x/PromoAgent',
    link: 'https://promoagent.onrender.com/',
  },
  {
    title: 'Percolation Hypotheses',
    description: 'A hypothesis generation engine built to accelerate computational research.',
    tags: ['Python', 'NLP', 'Research'],
    github: 'https://github.com/haroon0x/percolation-hypotheses-gen',
    link: 'https://percolation-hypotheses.onrender.com/',
  },
  {
    title: 'Neural Network From Scratch',
    description: 'Deep learning fundamentals implemented from first principles.',
    tags: ['Python', 'ML Fundamentals'],
    github: 'https://github.com/haroon0x/NNFromScratch',
  },
  {
    title: 'neighbourd',
    description: 'LAN discovery and pairing for local AI agents. No broker, no cloud.',
    tags: ['Go', 'mDNS', 'MCP'],
    github: 'https://github.com/haroon0x/neighbourd',
  },
  {
    title: 'Meeting Scheduling Agent',
    description: 'Local scheduling agent with LLM intent extraction and deterministic policy, booking real Google Calendar events.',
    tags: ['Python', 'Google Calendar', 'OpenRouter'],
    github: 'https://github.com/haroon0x/brace-scheduling-agent',
  },
  {
    title: 'Notion Agent Bridge',
    description: 'Chrome sidepanel to localhost bridge to agent-CLI edits applied to the Notion page DOM.',
    tags: ['Python', 'Chrome Extension', 'opencode'],
    github: 'https://github.com/haroon0x/notion-agent-bridge',
  },
];

export default function Work() {
  return (
    <>
      <Section id="work" className="scroll-mt-24 py-20 sm:py-28 lg:py-36">
        <Reveal amount={0.35} className="mb-10 sm:mb-14">
          <MonoLabel as="p" tracking="widest" className="mb-4">
            Selected work
          </MonoLabel>
          <Heading level={2} size="subtitle" className="max-w-4xl">
            Built to work in the real world.
          </Heading>
          <SquiggleDoodle className="mt-4 h-3 w-44 text-accent" />
        </Reveal>

        <div className="space-y-16 sm:space-y-24">
          {featuredProjects.map((project, index) => (
            <FeaturedProjectCaseStudy key={project.title} project={project} index={index} />
          ))}
        </div>

        <div className="mt-24 sm:mt-32">
          <div className="mb-6 flex items-center gap-4">
            <ArcArrowDoodle className="h-10 w-12 text-accent" />
            <DotDoodle className="h-7 w-8 text-accent" />
          </div>
          <Heading level={3} size="section" className="mb-6">
            Everything else
          </Heading>
          <div className="border-t border-border">
            {archiveProjects.map((project, index) => (
              <ProjectRow key={project.title} project={project} index={index + featuredProjects.length} />
            ))}
          </div>
        </div>
      </Section>

      <Section id="about" aria-label="About" className="scroll-mt-24 pb-24 sm:pb-32 lg:pb-40">
        <Reveal className="border-y border-border py-14 sm:py-20">
          <figure>
            <blockquote cite="https://www.nba.com/watch/video/2017/12/19/20171218-kobe-jersey-retirement-ceremony-kobe-bryant">
              <p className="max-w-5xl text-quote font-medium text-text-primary">
                Those times when you don’t feel like working, you’re too tired, you don’t want to push yourself, but you do it anyway.
                <span className="mt-5 block text-quote-lead text-accent">
                  That is actually the dream. That’s the dream.
                </span>
              </p>
            </blockquote>
            <figcaption className="mt-8 flex items-center gap-4">
              <span aria-hidden="true" className="h-px w-10 bg-border-strong" />
              <MonoLabel
                as="a"
                tracking="wide"
                href="https://www.nba.com/watch/video/2017/12/19/20171218-kobe-jersey-retirement-ceremony-kobe-bryant"
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-text-primary"
              >
                Kobe Bryant, 2017
              </MonoLabel>
            </figcaption>
          </figure>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
            <ActionLink href="/resume.pdf" external={false} hover="accent">
              Read résumé
            </ActionLink>
            <ActionLink to="/pull-requests" hover="accent">
              Open-source contributions
            </ActionLink>
          </div>
        </Reveal>
      </Section>
    </>
  );
}

function ProjectLinks({ project }: { project: FeaturedProject }) {
  return (
    <div className="flex flex-wrap items-center gap-5">
      {project.link && (
        <ActionLink href={project.link} size="sm" hover="accent">
          Live demo
        </ActionLink>
      )}
      <ActionLink href={project.github} size="sm" tone="muted" hover="accent" arrow="none">
        View code
      </ActionLink>
    </div>
  );
}

function ArchitectureFlow({ steps }: { steps: string[] }) {
  return (
    <div className="mt-8 border border-border bg-surface px-4 py-4 sm:px-5">
      <MonoLabel tracking="widest" className="mb-3 block">
        How it works
      </MonoLabel>
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {steps.map((step, index) => (
          <li key={step} className="inline-flex items-center gap-3">
            {index > 0 && (
              <span aria-hidden="true" className="font-mono text-label text-accent">
                →
              </span>
            )}
            <span className="border border-border-strong bg-background px-3 py-2 font-mono text-label uppercase tracking-label-tight text-text-primary">
              {step}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function FeaturedProjectCaseStudy({ project, index }: { project: FeaturedProject; index: number }) {
  const number = String(index + 1).padStart(2, '0');

  return (
    <Reveal as="article" y={24} duration={0.65} amount={0.2} className="border-t border-border pt-7 sm:pt-9">
      <div className="flex items-baseline gap-5 sm:gap-8">
        <MonoLabel size="md" tracking="tight" numeric>
          {number}
        </MonoLabel>
        <Heading level={3} size="heading">
          {project.title}
        </Heading>
      </div>
      <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <Text size="lead" className="max-w-lg sm:text-2xl sm:leading-10">
            {project.description}
          </Text>
          <MonoLabel as="p" tracking="wide" className="mt-6 leading-5">
            {project.tags.join(', ')}
          </MonoLabel>
          <div className="mt-8">
            <ProjectLinks project={project} />
          </div>
        </div>
        <dl className="grid content-start gap-8 sm:grid-cols-2 lg:gap-10">
          <DetailItem term="Problem" className="sm:col-span-2">
            {project.problem}
          </DetailItem>
          <DetailItem term="System" className="sm:col-span-2">
            {project.system}
          </DetailItem>
          <div className="sm:col-span-2">
            <MonoLabel as="dt" tracking="wide">
              Engineering proof
            </MonoLabel>
            <dd>
              <DetailList items={project.proof} />
            </dd>
          </div>
        </dl>
      </div>
      <ArchitectureFlow steps={project.flow} />
    </Reveal>
  );
}

function ProjectRow({ project, index }: { project: Project; index: number }) {
  const primaryUrl = project.link ?? project.github;

  return (
    <Reveal
      as="article"
      y={18}
      duration={0.55}
      delay={Math.min((index - featuredProjects.length) * 0.04, 0.2)}
      amount={0.35}
      className="group relative border-b border-border py-8 transition-colors sm:py-10"
    >
      <div className="absolute inset-0 -z-10 origin-left scale-x-0 bg-surface transition-transform duration-500 ease-out group-hover:scale-x-100" />
      <div className="grid items-start gap-5 sm:grid-cols-[3rem_minmax(12rem,1fr)_minmax(16rem,1.15fr)_auto] sm:gap-8">
        <MonoLabel size="md" tracking="tight" numeric>
          {String(index + 1).padStart(2, '0')}
        </MonoLabel>
        <Heading level={4} size="section">
          {project.title}
        </Heading>
        <div>
          <Text className="max-w-lg">{project.description}</Text>
          <MonoLabel as="p" tracking="wide" className="mt-4">
            {project.tags.join(', ')}
          </MonoLabel>
        </div>
        <div className="flex items-center gap-4 sm:justify-end">
          {project.link && (
            <ActionLink href={project.github} size="sm" tone="muted" arrow="none" className="flex">
              Code
            </ActionLink>
          )}
          <a
            href={primaryUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${project.title}`}
            className="flex h-11 w-11 items-center justify-center rounded-control border border-border text-text-primary transition-[border-color,color,transform] duration-150 hover:border-accent hover:text-accent group-hover:-translate-y-0.5 group-hover:translate-x-0.5 active:scale-[0.97]"
          >
            <ArrowUpRight className="h-5 w-5" />
          </a>
        </div>
      </div>
    </Reveal>
  );
}
