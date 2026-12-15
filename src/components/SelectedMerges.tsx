import { ArrowUpRight } from 'lucide-react';
import { MonoLabel, Reveal } from '../ds';
import { SELECTED_MERGES } from '../data/selectedMerges';

export default function SelectedMerges() {
  return (
    <section aria-labelledby="selected-merges-title" className="mt-12 scroll-mt-28 sm:mt-16">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <MonoLabel as="p" tone="accent" tracking="wide">
            Open-source proof
          </MonoLabel>
          <h2
            id="selected-merges-title"
            className="mt-3 text-2xl font-medium tracking-[-0.035em] text-text-primary sm:text-3xl"
          >
            Selected merges
          </h2>
        </div>
        <p className="max-w-md text-sm leading-6 text-text-secondary">
          Three merged pull requests that show the kind of work behind the archive.
        </p>
      </div>

      <div className="mt-6 grid gap-px border border-border bg-border lg:grid-cols-3">
        {SELECTED_MERGES.map((merge, index) => (
          <Reveal key={merge.url} as="article" amount={0.15} y={10} delay={index * 0.06} className="h-full">
            <a
              href={merge.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex h-full flex-col bg-background p-5 transition-colors duration-200 hover:bg-surface sm:p-6"
            >
              <div className="flex items-center justify-between gap-4 font-mono text-label uppercase tracking-label-tight">
                <span className="text-text-primary">{merge.org}</span>
                <span className="text-status-merged">Merged</span>
              </div>
              <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-label tracking-label-tight text-text-muted">
                <span className="text-text-secondary">{merge.repo}</span>
                <span>#{merge.number}</span>
                <span aria-hidden="true">·</span>
                <time dateTime={merge.dateISO}>{merge.dateLabel}</time>
              </p>
              <h3 className="mt-3 text-xl font-medium leading-snug tracking-[-0.03em] text-text-primary transition-colors duration-200 group-hover:text-accent">
                {merge.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-text-secondary">{merge.impact}</p>
              <span className="mt-auto flex items-center gap-2 pt-6 font-mono text-label uppercase tracking-label text-text-secondary transition-colors duration-200 group-hover:text-accent">
                Open PR
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
