import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ActionLink, Heading, MonoLabel, Reveal, Section, Text, cn } from '../ds';
import { FEATURED_PROJECTS, getProject } from '../data/projects';
import NotFound from './NotFound';

const SECTION_LINKS = [
  { id: 'problem', number: '01', label: 'Problem' },
  { id: 'architecture', number: '02', label: 'Architecture' },
  { id: 'decision', number: '03', label: 'Decision' },
  { id: 'artifact', number: '04', label: 'Artifact' },
  { id: 'limits', number: '05', label: 'Limits' },
];

const sectionLayout = 'grid gap-6 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-12';

export default function Project() {
  const { slug } = useParams();
  const project = getProject(slug);

  if (!project) return <NotFound />;

  const currentIndex = FEATURED_PROJECTS.findIndex((item) => item.slug === project.slug);
  const previous = FEATURED_PROJECTS[(currentIndex - 1 + FEATURED_PROJECTS.length) % FEATURED_PROJECTS.length];
  const next = FEATURED_PROJECTS[(currentIndex + 1) % FEATURED_PROJECTS.length];

  return (
    <div className="mx-auto w-full max-w-[72rem]">
      <main id="main-content">
        <Section className="pb-10 pt-32 sm:pb-12 sm:pt-40">
          <Reveal trigger="mount" y={18}>
            <Link
              to="/#work"
              className="inline-flex min-h-11 items-center gap-2 font-mono text-label uppercase tracking-label text-text-secondary transition-colors duration-fast hover:text-accent"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              All work
            </Link>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
              <MonoLabel as="p" tone="accent" tracking="wide">
                {project.order}
              </MonoLabel>
              <span className="h-px w-6 bg-border-strong" aria-hidden="true" />
              <MonoLabel as="p" tracking="wide">
                {project.kicker}
              </MonoLabel>
              <MonoLabel as="p" tracking="tight" className="sm:ml-auto">
                {project.status}
              </MonoLabel>
            </div>

            <Heading level={1} size="display" className="mt-6 max-w-4xl">
              {project.title}
            </Heading>
            <Text size="lead" tone="primary" className="mt-7 max-w-3xl">
              {project.headline}
            </Text>
            <Text size="base" tone="secondary" className="mt-4 max-w-2xl">
              {project.intro}
            </Text>

            <MonoLabel as="p" size="xs" tracking="tight" className="mt-7">
              {project.stack.join(' / ')}
            </MonoLabel>

            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
              <ActionLink href={project.links.repo} hover="accent" tone="primary">
                Repository
              </ActionLink>
              {project.links.demo && (
                <ActionLink href={project.links.demo} hover="accent" tone="accent">
                  {project.links.demoLabel ?? 'Live demo'}
                </ActionLink>
              )}
            </div>
          </Reveal>

          {project.visual && (
            <Reveal amount={0.1} y={12} className="mt-10 sm:mt-12">
              <figure>
                <div className="overflow-hidden border border-border bg-surface">
                  {project.visual.video ? (
                    <video
                      controls
                      playsInline
                      preload="none"
                      src={project.visual.video}
                      poster={project.visual.poster}
                      width={1280}
                      height={618}
                      aria-label={project.visual.alt}
                      className="block h-auto w-full"
                    >
                      <track
                        kind="captions"
                        src="/media/seen/seen-demo.vtt"
                        srcLang="en"
                        label="English captions"
                        default
                      />
                      <a href={project.visual.video}>Download the product tour</a>
                    </video>
                  ) : (
                    <img
                      src={project.visual.poster}
                      alt={project.visual.alt}
                      width={1280}
                      height={618}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-full"
                    />
                  )}
                </div>
                <figcaption className="mt-3 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                  <p className="max-w-2xl text-sm leading-6 text-text-muted">{project.visual.caption}</p>
                  <MonoLabel as="span" size="xs" tracking="tight">
                    {project.visual.label}
                  </MonoLabel>
                </figcaption>
              </figure>
            </Reveal>
          )}

          <nav
            aria-label="On this page"
            className={cn('flex flex-wrap gap-x-6 gap-y-0 border-y border-border', project.visual ? 'mt-8 sm:mt-10' : 'mt-10 sm:mt-12')}
          >
            {SECTION_LINKS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="inline-flex min-h-11 items-center gap-2 font-mono text-label uppercase tracking-label text-text-secondary transition-colors duration-fast hover:text-accent"
              >
                <span className="text-text-muted" aria-hidden="true">
                  {item.number}
                </span>
                {item.label}
              </a>
            ))}
          </nav>
        </Section>

        <Section
          as="section"
          id="problem"
          aria-labelledby="problem-title"
          className="scroll-mt-28 border-t border-border py-12 sm:py-16"
        >
          <Reveal amount={0.1} y={12} className={sectionLayout}>
            <MonoLabel as="p" tone="accent" tracking="wide">
              01 / Problem
            </MonoLabel>
            <div>
              <Heading level={2} size="section" id="problem-title" className="max-w-2xl">
                {project.problem.title}
              </Heading>
              <div className="mt-5 max-w-2xl space-y-4">
                {project.problem.paragraphs.map((paragraph) => (
                  <Text key={paragraph} size="base">
                    {paragraph}
                  </Text>
                ))}
              </div>
            </div>
          </Reveal>
        </Section>

        <Section
          as="section"
          id="architecture"
          aria-labelledby="architecture-title"
          className="scroll-mt-28 border-t border-border py-12 sm:py-16"
        >
          <Reveal amount={0.1} y={12} className={sectionLayout}>
            <MonoLabel as="p" tone="accent" tracking="wide">
              02 / Architecture
            </MonoLabel>
            <div>
              <Heading level={2} size="section" id="architecture-title" className="max-w-2xl">
                {project.architecture.title}
              </Heading>
              <Text size="base" className="mt-5 max-w-2xl">
                {project.architecture.intro}
              </Text>

              <ol className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
                {project.architecture.steps.map((step, index) => (
                  <li
                    key={step.title}
                    className={cn(
                      'flex h-full flex-col bg-background p-5',
                      index === project.architecture.steps.length - 1 && 'sm:col-span-2 lg:col-span-1',
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <MonoLabel tone="accent" numeric tracking="wide">
                        {String(index + 1).padStart(2, '0')}
                      </MonoLabel>
                      <span className="h-px flex-1 bg-border" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 text-base font-medium tracking-[-0.02em] text-text-primary">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-text-secondary">{step.detail}</p>
                  </li>
                ))}
              </ol>

              <p className="mt-4 max-w-3xl font-mono text-label leading-5 tracking-label-tight text-text-muted">
                {project.architecture.note}
              </p>
            </div>
          </Reveal>
        </Section>

        <Section
          as="section"
          id="decision"
          aria-labelledby="decision-title"
          className="scroll-mt-28 border-t border-border py-12 sm:py-16"
        >
          <Reveal amount={0.1} y={12} className={sectionLayout}>
            <MonoLabel as="p" tone="accent" tracking="wide">
              03 / Decision
            </MonoLabel>
            <div>
              <Heading level={2} size="section" id="decision-title" className="max-w-2xl">
                {project.decision.title}
              </Heading>
              <div className="mt-5 max-w-2xl space-y-4">
                {project.decision.paragraphs.map((paragraph) => (
                  <Text key={paragraph} size="base">
                    {paragraph}
                  </Text>
                ))}
              </div>

              <div className="mt-8 grid gap-px border border-border bg-border sm:grid-cols-2">
                <div className="bg-background p-5 sm:p-6">
                  <MonoLabel as="p" tone="accent" tracking="wide">
                    What it buys
                  </MonoLabel>
                  <p className="mt-3 text-sm leading-6 text-text-secondary">{project.decision.buys}</p>
                </div>
                <div className="bg-background p-5 sm:p-6">
                  <MonoLabel as="p" tracking="wide">
                    What it costs
                  </MonoLabel>
                  <p className="mt-3 text-sm leading-6 text-text-secondary">{project.decision.costs}</p>
                </div>
              </div>
            </div>
          </Reveal>
        </Section>

        <Section
          as="section"
          id="artifact"
          aria-labelledby="artifact-title"
          className="scroll-mt-28 border-t border-border py-12 sm:py-16"
        >
          <Reveal amount={0.1} y={12} className={sectionLayout}>
            <MonoLabel as="p" tone="accent" tracking="wide">
              04 / Artifact
            </MonoLabel>
            <div>
              <Heading level={2} size="section" id="artifact-title" className="max-w-2xl">
                {project.artifact.title}
              </Heading>
              <div className="mt-5 max-w-2xl space-y-4">
                {project.artifact.paragraphs.map((paragraph) => (
                  <Text key={paragraph} size="base">
                    {paragraph}
                  </Text>
                ))}
              </div>

              <figure className="mt-8 overflow-hidden border border-border bg-surface">
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border px-4 py-3 sm:px-5">
                  <MonoLabel as="span" size="sm" tracking="wide" tone="secondary">
                    Verified artifact
                  </MonoLabel>
                  <MonoLabel as="span" size="xs" tracking="tight">
                    {project.artifact.label}
                  </MonoLabel>
                </div>
                <pre
                  role="region"
                  tabIndex={0}
                  aria-label={`${project.title} verified artifact`}
                  className="overflow-x-auto p-4 font-mono text-label leading-6 text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:p-6"
                >
                  <code>{project.artifact.code}</code>
                </pre>
                <figcaption className="border-t border-border px-4 py-4 text-sm leading-6 text-text-muted sm:px-5">
                  <p>{project.artifact.caption}</p>
                  {project.artifact.link && (
                    <ActionLink href={project.artifact.link.href} size="sm" tone="accent" className="mt-3">
                      {project.artifact.link.label}
                    </ActionLink>
                  )}
                </figcaption>
              </figure>
            </div>
          </Reveal>
        </Section>

        <Section
          as="section"
          id="limits"
          aria-labelledby="limits-title"
          className="scroll-mt-28 border-t border-border py-12 sm:py-16"
        >
          <Reveal amount={0.1} y={12} className={sectionLayout}>
            <MonoLabel as="p" tone="accent" tracking="wide">
              05 / Limits
            </MonoLabel>
            <div>
              <Heading level={2} size="section" id="limits-title" className="max-w-2xl">
                What it does not do yet.
              </Heading>
              <ul className="mt-7 max-w-2xl border-t border-border">
                {project.limits.map((limit, index) => (
                  <li key={limit} className="flex gap-4 border-b border-border py-4">
                    <MonoLabel as="span" size="sm" tracking="tight" numeric className="mt-1 shrink-0">
                      {String(index + 1).padStart(2, '0')}
                    </MonoLabel>
                    <Text size="base" className="min-w-0">
                      {limit}
                    </Text>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </Section>

        <Section className="border-t border-border py-8 sm:py-10">
          <nav aria-label="More projects" className="grid gap-px border border-border bg-border sm:grid-cols-3">
            <Link
              to={`/work/${previous.slug}`}
              className="group flex min-h-24 flex-col justify-between gap-4 bg-background p-5 transition-colors duration-fast hover:bg-surface"
            >
              <span className="font-mono text-label uppercase tracking-label text-text-muted">← Previous</span>
              <span className="font-medium tracking-[-0.025em] text-text-primary transition-colors group-hover:text-accent">
                {previous.title}
              </span>
            </Link>
            <Link
              to="/#work"
              className="group flex min-h-24 flex-col items-start justify-center gap-2 bg-background p-5 transition-colors duration-fast hover:bg-surface sm:items-center"
            >
              <span className="font-mono text-label uppercase tracking-label text-text-muted">All work</span>
              <span className="inline-flex items-center gap-2 text-sm text-text-primary transition-colors group-hover:text-accent">
                Back to the project index
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
            <Link
              to={`/work/${next.slug}`}
              className="group flex min-h-24 flex-col justify-between gap-4 bg-background p-5 text-left transition-colors duration-fast hover:bg-surface sm:items-end sm:text-right"
            >
              <span className="font-mono text-label uppercase tracking-label text-text-muted">Next →</span>
              <span className="font-medium tracking-[-0.025em] text-text-primary transition-colors group-hover:text-accent">
                {next.title}
              </span>
            </Link>
          </nav>
        </Section>
      </main>
    </div>
  );
}
