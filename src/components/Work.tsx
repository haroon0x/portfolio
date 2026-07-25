import { ArrowUpRight } from 'lucide-react';
import { ActionLink, DetailItem, DetailList, Heading, MonoLabel, Reveal, Section, Text } from '../ds';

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
}

const featuredProjects: FeaturedProject[] = [
  {
    title: 'Wake AI',
    description: 'Private, searchable AI memory built for Android.',
    problem: 'Useful information is scattered across notifications, screens, apps, and conversations, then becomes difficult to retrieve when only its meaning is remembered.',
    system: 'Wake captures text on device, stores it in Room, combines FTS keyword retrieval with local embeddings, and grounds answers in cited memories using an on-device or user-selected cloud model.',
    proof: ['On-device text and embeddings', 'Hybrid semantic and keyword retrieval', 'Cited answers with approval-gated actions'],
    tags: ['Kotlin', 'Jetpack Compose', 'Gemma'],
    github: 'https://github.com/haroon0x/Wake-ai',
  },
  {
    title: 'DeadDrop',
    description: 'A local-first coding task inbox reachable from anywhere.',
    problem: 'Remote task handoff should not require exposing a developer machine, local repositories, or credentials to a hosted service.',
    system: 'A hosted FastAPI inbox queues work while an authenticated Go worker polls outbound, runs the configured local agent, and returns logs, status, summary, and git diff.',
    proof: ['Outbound-only local worker', 'Token-separated owner and worker access', 'Human-reviewed diff receipts'],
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
    tags: ['FastAPI', 'Kafka', 'PostgreSQL'],
    github: 'https://github.com/haroon0x/OutSync',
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
        </Reveal>

        <div className="space-y-16 sm:space-y-24">
          {featuredProjects.map((project, index) => (
            <FeaturedProjectCaseStudy key={project.title} project={project} index={index} />
          ))}
        </div>

        <div className="mt-24 sm:mt-32">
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
          <div>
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
              <ActionLink
                href="https://drive.google.com/file/d/1fcm8Z6ul2k97JCTBcJoufh6UHVeSKiOv/view?usp=sharing"
                hover="accent"
              >
                Read résumé
              </ActionLink>
              <ActionLink to="/pull-requests" hover="accent">
                Open-source contributions
              </ActionLink>
            </div>
          </div>
        </Reveal>
      </Section>
    </>
  );
}

function ProjectLinks({ project }: { project: FeaturedProject }) {
  const primaryUrl = project.link ?? project.github;

  return (
    <div className="flex items-center gap-5">
      {project.link && (
        <ActionLink href={project.github} size="sm" hover="accent" arrow="none">
          View code
        </ActionLink>
      )}
      <ActionLink href={primaryUrl} size="sm" tone="primary" hover="accent">
        {project.link ? 'Open project' : 'View repository'}
      </ActionLink>
    </div>
  );
}

function FeaturedProjectCaseStudy({ project, index }: { project: FeaturedProject; index: number }) {
  const number = String(index + 1).padStart(2, '0');
  const mirrored = index === 2;

  if (index === 0) {
    return (
      <Reveal as="article" y={24} duration={0.65} amount={0.2} className="border-t border-border pt-7 sm:pt-9">
        <div className="flex items-baseline gap-5 sm:gap-8">
          <MonoLabel size="md" tracking="tight" numeric>
            {number}
          </MonoLabel>
          <Heading level={3} size="display">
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
          <dl className="grid gap-8 sm:grid-cols-2 lg:gap-10">
            <DetailItem term="Problem" className="sm:col-span-2">
              {project.problem}
            </DetailItem>
            <DetailItem term="System">{project.system}</DetailItem>
            <div>
              <MonoLabel as="dt" tracking="wide">
                Engineering proof
              </MonoLabel>
              <dd>
                <DetailList items={project.proof} />
              </dd>
            </div>
          </dl>
        </div>
      </Reveal>
    );
  }

  const summary = (
    <div className={mirrored ? 'lg:col-start-3' : ''}>
      <Heading level={3} size="heading">
        {project.title}
      </Heading>
      <Text size="lead" className="mt-5 max-w-md">
        {project.description}
      </Text>
      <MonoLabel as="p" tracking="wide" className="mt-5 leading-5">
        {project.tags.join(', ')}
      </MonoLabel>
      <div className="mt-8">
        <ProjectLinks project={project} />
      </div>
    </div>
  );

  const detail = (
    <div className={mirrored ? 'lg:col-start-2 lg:row-start-1 lg:border-r lg:border-border lg:pr-8' : 'lg:border-l lg:border-border lg:pl-8'}>
      <dl className="space-y-8">
        <DetailItem term="Problem" bodyClassName="max-w-2xl">
          {project.problem}
        </DetailItem>
        <DetailItem term="System" bodyClassName="max-w-2xl">
          {project.system}
        </DetailItem>
        <div>
          <MonoLabel as="dt" tracking="wide">
            Engineering proof
          </MonoLabel>
          <dd>
            <DetailList items={project.proof} />
          </dd>
        </div>
      </dl>
    </div>
  );

  return (
    <Reveal as="article" y={24} duration={0.65} amount={0.2} className="border-t border-border pt-7 sm:pt-9">
      <div className={`grid gap-8 lg:gap-10 ${mirrored ? 'lg:grid-cols-[4rem_minmax(0,1.2fr)_minmax(16rem,0.8fr)]' : 'lg:grid-cols-[4rem_minmax(16rem,0.8fr)_minmax(0,1.2fr)]'}`}>
        <MonoLabel size="md" tracking="tight" numeric className="lg:col-start-1 lg:row-start-1">
          {number}
        </MonoLabel>
        {mirrored ? detail : summary}
        {mirrored ? summary : detail}
      </div>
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
