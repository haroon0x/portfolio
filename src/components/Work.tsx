import { ArrowUpRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ActionLink, Heading, MonoLabel, Reveal, Section, Text, cn } from '../ds';
import { FEATURED_PROJECTS, OTHER_PROJECTS, PROJECT_COUNT } from '../data/projects';

export default function Work() {
  return (
    <>
      <Section id="work" className="scroll-mt-24 py-14 sm:py-20 lg:py-24">
        <Reveal amount={0.15} className="mb-10 flex flex-wrap items-end justify-between gap-6 sm:mb-14">
          <Heading level={2} size="heading" uppercase className="tracking-[-0.02em]">
            Projects
          </Heading>
          <MonoLabel numeric>
            {String(PROJECT_COUNT).padStart(2, '0')} projects
          </MonoLabel>
        </Reveal>

        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:gap-x-16 lg:gap-y-14">
          {FEATURED_PROJECTS.map((project, index) => {
            const hasPreview = Boolean(project.preview);
            return (
              <Reveal
                key={project.slug}
                as="article"
                amount={0.15}
                y={12}
                delay={(index % 2) * 0.08}
                className={cn('h-full', hasPreview && 'sm:col-span-2')}
              >
                <Link
                  to={`/work/${project.slug}`}
                  className={cn(
                    'group flex h-full min-w-0 flex-col border-t border-border pt-5 transition-colors duration-300 hover:border-accent focus-visible:border-accent',
                    hasPreview && 'gap-6 lg:grid lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-10',
                  )}
                >
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-center justify-between gap-4">
                      <MonoLabel size="sm" tracking="tight" numeric>
                        {project.order}
                      </MonoLabel>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 text-text-muted transition-[color,transform] duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5"
                      />
                    </div>
                    <Heading
                      level={3}
                      size="heading"
                      className="mt-5 text-text-primary transition-colors duration-300 group-hover:text-accent sm:mt-7"
                    >
                      {project.title}
                    </Heading>
                    <Text size="base" tone="secondary" className="mt-3 max-w-md">
                      {project.description}
                    </Text>
                    <MonoLabel as="p" size="xs" tracking="tight" className="mt-4">
                      {project.stack.join(' / ')}
                    </MonoLabel>
                    <span className="mt-auto flex items-center gap-2 pt-8 font-mono text-label uppercase tracking-label text-text-secondary transition-colors duration-300 group-hover:text-accent">
                      View project
                      <span aria-hidden="true">→</span>
                    </span>
                  </div>

                  {project.preview && (
                    <div className="relative min-w-0 self-start overflow-hidden border border-border bg-surface transition-colors duration-300 group-hover:border-border-strong lg:self-center">
                      <img
                        src={project.preview.image}
                        alt={project.preview.alt}
                        width={1280}
                        height={618}
                        loading="lazy"
                        decoding="async"
                        className="block aspect-[1280/618] h-auto w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                      />
                      <span className="absolute left-3 top-3 inline-flex items-center gap-2 border border-border-strong bg-background/85 px-2.5 py-1.5 font-mono text-label-xs uppercase tracking-label text-text-primary backdrop-blur-sm">
                        <Play className="h-3 w-3 fill-current text-accent" aria-hidden="true" />
                        {project.preview.label}
                      </span>
                    </div>
                  )}
                </Link>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-20 sm:mt-24">
          <Reveal amount={0.15} className="flex flex-wrap items-end justify-between gap-4">
            <MonoLabel tracking="widest">More work</MonoLabel>
            <MonoLabel numeric>{String(OTHER_PROJECTS.length).padStart(2, '0')} projects</MonoLabel>
          </Reveal>
          <div className="mt-6 grid border-t border-border sm:grid-cols-2 sm:gap-x-12">
            {OTHER_PROJECTS.map((project, archiveIndex) => {
              const index = archiveIndex + FEATURED_PROJECTS.length;
              return (
                <Reveal
                  key={project.href}
                  as="article"
                  amount={0.12}
                  y={10}
                  delay={(archiveIndex % 2) * 0.06}
                  className="h-full"
                >
                  <a
                    href={project.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex h-full items-start gap-4 border-b border-border py-5 sm:py-6"
                  >
                    <MonoLabel size="sm" tracking="tight" numeric className="mt-1">
                      {String(index + 1).padStart(2, '0')}
                    </MonoLabel>
                    <div className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="font-medium tracking-[-0.03em] text-text-primary transition-colors duration-300 group-hover:text-accent">
                          {project.title}
                        </span>
                        {project.status && (
                          <MonoLabel
                            as="span"
                            size="xs"
                            tracking="tight"
                            className="border border-border px-2 py-1 text-text-muted"
                          >
                            {project.status}
                          </MonoLabel>
                        )}
                      </span>
                      <Text size="sm" tone="secondary" className="mt-1.5 block">
                        {project.description}
                      </Text>
                      <MonoLabel as="span" size="xs" tracking="tight" className="mt-2 block">
                        {project.stack.join(' / ')}
                      </MonoLabel>
                    </div>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="mt-1 h-4 w-4 shrink-0 text-text-muted transition-[color,transform] duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent group-focus-visible:-translate-y-0.5 group-focus-visible:translate-x-0.5"
                    />
                  </a>
                </Reveal>
              );
            })}
          </div>
        </div>
      </Section>

      <Section id="about" aria-label="About" className="scroll-mt-24 pb-16 sm:pb-20">
        <div className="grid gap-10 border-t border-border pt-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16 lg:pt-14">
          <div>
            <Heading level={2} size="heading" uppercase className="max-w-md tracking-[-0.02em]">
              Under the <span className="text-text-muted">demo.</span>
            </Heading>
          </div>

          <div>
            <Text size="lead" className="max-w-xl">
              I build what sits under the product: memory, retrieval, and tool calls.
            </Text>
            <Text size="base" tone="muted" className="mt-4 max-w-xl">
              Notice AI, my first product attempt, is archived. The lessons carried into the work above.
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
              <ActionLink href="https://drive.google.com/file/d/149ruPOd_Mi8v53TbwwFXum6EfYQrNk4h/view" hover="accent" aria-label="Open résumé as PDF">
                Résumé / PDF
              </ActionLink>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
