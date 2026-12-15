import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { ArrowDownUp, ArrowUpRight, ChevronDown, Filter } from 'lucide-react';
import { curatePRData, loadPRData, type PRData, type PullRequest } from '../data/prData';
import SelectedMerges from '../components/SelectedMerges';
import {
  ControlChip,
  Heading,
  KineticText,
  MonoLabel,
  SearchField,
  Section,
  StatDefinition,
  Text,
  ease,
  statusClass,
} from '../ds';

type SortBy = 'depth' | 'date' | 'repo';
type SortOrder = 'asc' | 'desc';
type FilterStatus = 'all' | 'merged' | 'open';

interface OrganizationSummary {
  name: string;
  pullRequests: number;
  repositories: number;
  merged: number;
  open: number;
  closed: number;
}

interface RepositorySummary {
  name: string;
  pullRequests: number;
  merged: number;
  open: number;
  closed: number;
  latestActivity: number;
  languages: string[];
}

interface RepositoryGroup extends RepositorySummary {
  prs: PullRequest[];
}

const cleanDescription = (description: string) => description
  .replace(/#{1,6}\s*/g, '')
  .replace(/[*_`]/g, '')
  .replace(/\s+/g, ' ')
  .trim();

const PullRequests = ({ initialData }: { initialData?: PRData }) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rawData, setRawData] = useState<PRData | null>(initialData ?? null);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortBy>('depth');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileDetailsRef = useRef<HTMLDetailsElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const organizationParam = searchParams.get('org');
  const repositoryParam = searchParams.get('repo');

  const data = useMemo<PRData | null>(() => (rawData ? curatePRData(rawData) : null), [rawData]);

  useEffect(() => {
    if (initialData) return;

    let active = true;

    loadPRData()
      .then((prData) => {
        if (active) setRawData(prData);
      })
      .catch((err: unknown) => {
        if (!active) return;
        console.error('Error loading PR data:', err);
        setError('Failed to load pull requests data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialData]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement || target?.isContentEditable;

      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }

      if (event.key === 'Escape' && document.activeElement === searchInputRef.current) {
        setSearchQuery('');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(searchQuery), 120);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  const monthlyActivity = useMemo(() => {
    const now = new Date();
    const currentMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    const counts = new Map<string, number>();

    data?.prs.forEach((pr) => {
      const date = new Date(pr.date);
      const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    return Array.from({ length: 12 }, (_, index) => {
      const date = new Date(Date.UTC(currentMonth.getUTCFullYear(), currentMonth.getUTCMonth() - (11 - index), 1));
      const key = `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
      return {
        key,
        date,
        count: counts.get(key) ?? 0,
        isCurrent: index === 11,
      };
    });
  }, [data]);

  const peakMonth = monthlyActivity.reduce((peak, month) => month.count > peak.count ? month : peak, monthlyActivity[0]);
  const peakMonthLabel = peakMonth.date.toLocaleDateString('en', { month: 'long', year: 'numeric', timeZone: 'UTC' });
  const peakCount = Math.max(...monthlyActivity.map((month) => month.count), 1);

  const organizations = useMemo<OrganizationSummary[]>(() => {
    if (!data) return [];
    const summaries = new Map<string, OrganizationSummary & { repositoryNames: Set<string> }>();

    data.prs.forEach((pr) => {
      const [owner, repository] = pr.repo.split('/');
      const key = owner.toLocaleLowerCase();
      const existing = summaries.get(key) ?? {
        name: owner,
        pullRequests: 0,
        repositories: 0,
        merged: 0,
        open: 0,
        closed: 0,
        repositoryNames: new Set<string>(),
      };

      existing.pullRequests += 1;
      existing.merged += pr.status === 'Merged' ? 1 : 0;
      existing.open += pr.status === 'Open' ? 1 : 0;
      existing.closed += pr.status === 'Closed' ? 1 : 0;
      existing.repositoryNames.add(repository);
      existing.repositories = existing.repositoryNames.size;
      summaries.set(key, existing);
    });

    return Array.from(summaries.values())
      .map((summary) => ({
        name: summary.name,
        pullRequests: summary.pullRequests,
        repositories: summary.repositories,
        merged: summary.merged,
        open: summary.open,
        closed: summary.closed,
      }))
      .sort((a, b) => b.pullRequests - a.pullRequests || a.name.localeCompare(b.name));
  }, [data]);

  const activeOrganization = organizations.find(
    (organization) => organization.name.toLocaleLowerCase() === organizationParam?.toLocaleLowerCase(),
  ) ?? null;

  const organizationPRs = useMemo(() => {
    if (!data) return [];
    return activeOrganization
      ? data.prs.filter((pr) => pr.repo.split('/')[0].toLocaleLowerCase() === activeOrganization.name.toLocaleLowerCase())
      : data.prs;
  }, [activeOrganization, data]);

  const repositories = useMemo<RepositorySummary[]>(() => {
    const summaries = new Map<string, RepositorySummary>();

    organizationPRs.forEach((pr) => {
      const existing = summaries.get(pr.repo) ?? {
        name: pr.repo,
        pullRequests: 0,
        merged: 0,
        open: 0,
        closed: 0,
        latestActivity: 0,
        languages: [],
      };
      existing.pullRequests += 1;
      existing.merged += pr.status === 'Merged' ? 1 : 0;
      existing.open += pr.status === 'Open' ? 1 : 0;
      existing.closed += pr.status === 'Closed' ? 1 : 0;
      existing.latestActivity = Math.max(existing.latestActivity, Date.parse(pr.date));
      existing.languages = Array.from(new Set([...existing.languages, ...pr.languages])).slice(0, 3);
      summaries.set(pr.repo, existing);
    });

    return Array.from(summaries.values())
      .sort((a, b) => b.pullRequests - a.pullRequests || a.name.localeCompare(b.name));
  }, [organizationPRs]);

  const activeRepository = repositories.find(
    (repository) => repository.name.toLocaleLowerCase() === repositoryParam?.toLocaleLowerCase(),
  ) ?? null;

  const filteredPRs = useMemo(() => {
    const repositoryFiltered = activeRepository
      ? organizationPRs.filter((pr) => pr.repo.toLocaleLowerCase() === activeRepository.name.toLocaleLowerCase())
      : organizationPRs;
    const statusFiltered = filterStatus === 'all'
      ? [...repositoryFiltered]
      : repositoryFiltered.filter((pr) => pr.status.toLowerCase() === filterStatus);
    const query = debouncedQuery.trim().toLocaleLowerCase();
    return query
      ? statusFiltered.filter((pr) => (
          pr.title.toLocaleLowerCase().includes(query) ||
          pr.repo.toLocaleLowerCase().includes(query) ||
          pr.description.toLocaleLowerCase().includes(query) ||
          pr.languages.some((language) => language.toLocaleLowerCase().includes(query))
        ))
      : statusFiltered;
  }, [activeRepository, filterStatus, organizationPRs, debouncedQuery]);

  const repositoryGroups = useMemo<RepositoryGroup[]>(() => {
    const groups = new Map<string, RepositoryGroup>();

    filteredPRs.forEach((pr) => {
      const existing = groups.get(pr.repo) ?? {
        name: pr.repo,
        pullRequests: 0,
        merged: 0,
        open: 0,
        closed: 0,
        latestActivity: 0,
        languages: [],
        prs: [],
      };
      existing.prs.push(pr);
      existing.pullRequests += 1;
      existing.merged += pr.status === 'Merged' ? 1 : 0;
      existing.open += pr.status === 'Open' ? 1 : 0;
      existing.closed += pr.status === 'Closed' ? 1 : 0;
      existing.latestActivity = Math.max(existing.latestActivity, Date.parse(pr.date));
      existing.languages = Array.from(new Set([...existing.languages, ...pr.languages])).slice(0, 3);
      groups.set(pr.repo, existing);
    });

    const direction = sortOrder === 'asc' ? 1 : -1;
    return Array.from(groups.values())
      .map((group) => ({
        ...group,
        prs: group.prs.sort((a, b) => Date.parse(b.date) - Date.parse(a.date)),
      }))
      .sort((a, b) => {
        if (sortBy === 'depth') return (a.pullRequests - b.pullRequests) * direction || a.name.localeCompare(b.name);
        if (sortBy === 'date') return (a.latestActivity - b.latestActivity) * direction || a.name.localeCompare(b.name);
        return a.name.localeCompare(b.name) * direction;
      });
  }, [filteredPRs, sortBy, sortOrder]);

  const toggleSort = (nextSortBy: SortBy) => {
    if (sortBy === nextSortBy) {
      setSortOrder((currentOrder) => currentOrder === 'asc' ? 'desc' : 'asc');
      return;
    }

    setSortBy(nextSortBy);
    setSortOrder(nextSortBy === 'repo' ? 'asc' : 'desc');
  };

  const sortLabel = (label: string, value: SortBy) => (
    sortBy === value ? `Sort by ${label}, currently ${sortOrder === 'asc' ? 'ascending' : 'descending'}` : `Sort by ${label}`
  );

  const selectFilter = (status: FilterStatus) => {
    setFilterStatus(status);
  };

  const selectOrganization = (organization: string | null) => {
    const nextParams = new URLSearchParams(searchParams);
    if (organization) {
      nextParams.set('org', organization);
    } else {
      nextParams.delete('org');
    }
    nextParams.delete('repo');
    setSearchParams(nextParams, { replace: true });
  };

  const focusSearch = () => {
    requestAnimationFrame(() => searchInputRef.current?.focus({ preventScroll: true }));
  };

  const selectRepository = (repository: string | null) => {
    if (mobileDetailsRef.current) mobileDetailsRef.current.open = false;
    const nextParams = new URLSearchParams(searchParams);
    if (repository) {
      nextParams.set('repo', repository);
    } else {
      nextParams.delete('repo');
    }
    setSearchParams(nextParams, { replace: true });
  };

  const resetControls = () => {
    setFilterStatus('all');
    setSearchQuery('');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('org');
    nextParams.delete('repo');
    setSearchParams(nextParams, { replace: true });
  };

  const renderRepositoryIndex = () => (
    <nav aria-label="Repository index">
      <button
        type="button"
        onClick={() => selectRepository(null)}
        aria-pressed={!activeRepository}
        className={`flex min-h-11 w-full items-center justify-between border-b border-border px-4 text-left font-mono text-label uppercase tracking-label transition-[color,transform] duration-150 active:scale-[0.985] ${!activeRepository ? 'bg-accent-muted text-accent' : 'text-text-secondary hover:bg-surface hover:text-text-primary'}`}
      >
        <span>All repositories</span>
        <span className="tabular-nums">{organizationPRs.length.toString().padStart(2, '0')}</span>
      </button>
      <ol>
        {repositories.map((repository, index) => {
          const isActive = activeRepository?.name === repository.name;
          const label = activeOrganization ? repository.name.split('/')[1] : repository.name;

          return (
            <li key={repository.name}>
              <button
        type="button"
                onClick={() => selectRepository(isActive ? null : repository.name)}
                aria-pressed={isActive}
                aria-label={`${isActive ? 'Clear' : 'Show'} ${repository.name}: ${repository.pullRequests} pull requests`}
                className={`group flex min-h-12 w-full items-center gap-3 border-b border-border px-4 text-left transition-[background-color,transform] duration-150 active:scale-[0.985] ${isActive ? 'bg-accent-muted' : 'hover:bg-surface'}`}
              >
                <span className={`font-mono text-label tabular-nums tracking-label-tight ${isActive ? 'text-accent' : 'text-text-muted'}`}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={`min-w-0 flex-1 truncate text-sm tracking-[-0.015em] ${isActive ? 'text-accent' : 'text-text-primary'}`}>
                  {label}
                </span>
                <span className="font-mono text-label tabular-nums tracking-label-tight text-text-muted">
                  {repository.pullRequests.toString().padStart(2, '0')}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );

  return (
    <div className="mx-auto w-full max-w-[72rem]">
      <Section as="main" id="main-content" className="min-h-[100svh] pb-24 pt-32 sm:pb-32 sm:pt-40 lg:pb-40">
      <header className="max-w-5xl">
        <Heading level={1} size="display">
          <KineticText text="Open source contributions" delay={0.08} />
        </Heading>
        <Text size="lead" className="mt-8 max-w-2xl">
          Pull requests across Kubeflow, Supermemory, Gemma Facet, and other systems I use.
        </Text>
      </header>

      {data && !loading && (
        <dl className="mt-14 grid grid-cols-2 border-y border-border sm:mt-20 md:grid-cols-4">
          <StatDefinition
            label="Total"
            value={data.total}
            delay={0}
            duration={900}
            className="border-b border-r border-border py-6 pr-5 md:border-b-0 md:px-6 md:first:pl-0"
          />
          <StatDefinition
            label="Merged"
            value={data.merged}
            tone="merged"
            delay={70}
            duration={900}
            className="border-b border-border py-6 pl-5 md:border-b-0 md:border-r md:px-6"
          />
          <StatDefinition
            label="Open"
            value={data.open}
            tone="open"
            delay={140}
            duration={900}
            className="border-b border-r border-border py-6 pr-5 md:border-b-0 md:px-6"
          />
          <StatDefinition
            label="Organizations"
            value={organizations.length}
            tone="accent"
            delay={210}
            duration={900}
            className="border-b border-border py-6 pl-5 md:border-b-0 md:px-6"
          />
        </dl>
      )}

      {data && !loading && (
        <section aria-labelledby="activity-timeline-title" className="mt-10 border-b border-border pb-8 sm:mt-12">
          <div className="flex items-center justify-between gap-6">
            <MonoLabel as="h2" id="activity-timeline-title" tracking="wide">Activity / last 12 months</MonoLabel>
            <MonoLabel numeric>{monthlyActivity.reduce((total, month) => total + month.count, 0)} PRs</MonoLabel>
          </div>
          <p className="sr-only">12-month activity: peak {peakMonth.count} pull requests in {peakMonthLabel}.</p>
          <div aria-hidden="true" className="mt-5 grid h-[5.25rem] grid-cols-12 gap-1.5 sm:gap-3">
            {monthlyActivity.map((month, index) => {
              const monthLabel = month.date.toLocaleDateString('en', { month: 'short', timeZone: 'UTC' });
              const showLabel = month.isCurrent || month.date.getUTCMonth() === 0;
              const heightPct = Math.max(month.count ? 6 : 2, (month.count / peakCount) * 100);

              return (
                <div key={month.key} className="relative flex h-16 items-end">
                  {month.count > 0 && month.count === peakCount && (
                    <span className="absolute -top-6 left-1/2 -translate-x-1/2 font-mono text-label tabular-nums text-text-primary">
                      {month.count}
                    </span>
                  )}
                  <motion.span
                    initial={shouldReduceMotion ? false : { scaleY: 0 }}
                    whileInView={{ scaleY: 1 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.5, delay: shouldReduceMotion ? 0 : index * 0.035, ease: ease.snap }}
                    style={{ height: `${heightPct}%` }}
                    className={`block w-full origin-bottom ${month.isCurrent ? 'bg-accent' : 'bg-border-strong'}`}
                  />
                  {showLabel && (
                    <span className={`absolute top-[4.25rem] font-mono text-label uppercase tracking-label-tight ${month.isCurrent ? 'right-0 text-accent' : 'left-0 text-text-muted'}`}>
                      {monthLabel}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {data && !loading && (
        <section aria-labelledby="organization-index-title" className="mt-12 scroll-mt-28 sm:mt-16">
          <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 border-b border-border pb-9">
            <Heading level={2} size="display" id="organization-index-title" className="max-w-3xl">
              Where the work landed.
            </Heading>
            <div className="flex flex-col items-start gap-4 sm:items-end">
              <button
        type="button"
                onClick={() => selectOrganization(null)}
                aria-pressed={!activeOrganization}
                className={`inline-flex min-h-11 items-center gap-3 rounded-control border px-4 font-mono text-label uppercase tracking-label transition-[border-color,background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] ${!activeOrganization ? 'border-accent bg-accent-muted text-accent' : 'border-border text-text-secondary hover:border-accent hover:text-accent'}`}
              >
                All organizations
                <span className="tabular-nums">{data.total.toString().padStart(2, '0')} PRs</span>
              </button>
              <p className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-label uppercase tracking-label-tight text-text-muted">
                <span className="text-status-merged">M / merged</span>
                <span className="text-status-open">O / open</span>
                <span className="text-status-closed">C / closed</span>
              </p>
            </div>
          </div>

          <ol className="grid border-l border-t border-border sm:grid-cols-2 xl:grid-cols-4">
            {organizations.map((organization, index) => {
              const isActive = activeOrganization?.name === organization.name;
              const contributionWidth = Math.max(8, (organization.pullRequests / organizations[0].pullRequests) * 100);
              const mark = organization.name.replace(/[^a-z0-9]/gi, '').slice(0, 3).toLocaleUpperCase();

              return (
                <li key={organization.name} className={`border-b border-r border-border ${index === 0 ? 'xl:col-span-2' : ''}`}>
                  <button
        type="button"
                    onClick={() => selectOrganization(isActive ? null : organization.name)}
                    aria-pressed={isActive}
                    aria-label={`${isActive ? 'Clear' : 'Show'} ${organization.name} contributions: ${organization.pullRequests} pull requests across ${organization.repositories} repositories`}
                    className={`group relative flex min-h-36 w-full flex-col overflow-hidden p-5 text-left transition-[background-color,color,transform] duration-200 ease-snap hover:-translate-y-0.5 active:scale-[0.985] sm:p-6 ${isActive ? 'bg-accent-muted' : 'hover:bg-surface'}`}
                  >
                    <span className={`absolute inset-y-0 left-0 w-0.5 transition-colors duration-150 ${isActive ? 'bg-accent' : 'bg-transparent group-hover:bg-border-strong'}`} />
                    <span className="flex w-full items-start justify-between gap-5">
                      <span className="inline-flex items-center gap-3 font-mono text-label uppercase tracking-label-wide text-text-muted">
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        <span aria-hidden="true" className={`flex h-8 min-w-10 items-center justify-center border px-2 tracking-label-tight transition-colors duration-150 ${isActive ? 'border-accent text-accent' : 'border-border text-text-secondary group-hover:border-border-strong group-hover:text-text-primary'}`}>
                          {mark}
                        </span>
                      </span>
                      <span className={`font-mono text-label uppercase tracking-label transition-colors duration-150 ${isActive ? 'text-accent' : 'text-text-muted group-hover:text-text-primary'}`}>
                        {organization.pullRequests.toString().padStart(2, '0')} PRs
                      </span>
                    </span>

                    <span className={`mt-5 block font-medium tracking-[-0.035em] text-text-primary ${index === 0 ? 'text-[clamp(1.4rem,2.4vw,2.15rem)]' : 'text-[clamp(1.25rem,2vw,1.65rem)]'}`}>
                      {organization.name}
                    </span>

                    <span className="mt-auto block w-full pt-5">
                      <span className="block h-[3px] w-full bg-border">
                        <motion.span
                          initial={shouldReduceMotion ? false : { scaleX: 0 }}
                          whileInView={{ scaleX: 1 }}
                          viewport={{ once: true, amount: 0.4 }}
                          transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : index * 0.06, ease: ease.snap }}
                          className={`block h-full origin-left ${isActive ? 'bg-accent' : 'bg-border-strong'}`}
                          style={{ width: `${contributionWidth}%` }}
                        />
                      </span>
                      <span className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 font-mono text-label uppercase tracking-label-tight text-text-muted">
                        <span>{organization.repositories} {organization.repositories === 1 ? 'repository' : 'repositories'}</span>
                        <span className="flex items-center gap-3 tabular-nums">
                          <span className="text-status-merged">M {organization.merged}</span>
                          <span className="text-status-open">O {organization.open}</span>
                          <span className="text-status-closed">C {organization.closed}</span>
                        </span>
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      <SelectedMerges />

      <section aria-label="Pull request controls" className="mt-10 border-y border-border py-5 sm:mt-12">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p aria-live="polite" className="font-mono text-label uppercase tracking-label-wide text-text-primary">
            {activeOrganization ? `${activeOrganization.name} / ` : ''}{activeRepository ? `${activeRepository.name.split('/')[1]} / ` : ''}{filteredPRs.length} matches
          </p>
          {data?.lastUpdated && (
            <p className="font-mono text-label uppercase tracking-label text-text-muted">
              Updated {new Date(data.lastUpdated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}
            </p>
          )}
        </div>

        <SearchField
          ref={searchInputRef}
          label="Search pull requests"
          aria-keyshortcuts="/ Escape"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          placeholder="Search title, repository, or technology"
          className="mt-5 max-w-2xl"
        />

        <div className="mt-5 flex flex-wrap items-start justify-between gap-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-2 font-mono text-label uppercase tracking-label text-text-muted">
              <Filter className="h-3.5 w-3.5" />
              Filter
            </span>
            <ControlChip
              onClick={() => selectFilter('all')}
              aria-label="Show all pull requests"
              aria-pressed={filterStatus === 'all'}
              pressed={filterStatus === 'all'}
            >
              All
            </ControlChip>
            <ControlChip
              onClick={() => selectFilter('merged')}
              aria-label="Show merged pull requests"
              aria-pressed={filterStatus === 'merged'}
              pressed={filterStatus === 'merged'}
            >
              Merged
            </ControlChip>
            <ControlChip
              onClick={() => selectFilter('open')}
              aria-label="Show open pull requests"
              aria-pressed={filterStatus === 'open'}
              pressed={filterStatus === 'open'}
            >
              Open
            </ControlChip>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-2 font-mono text-label uppercase tracking-label text-text-muted">
              <ArrowDownUp className="h-3.5 w-3.5" />
              Sort
            </span>
            <ControlChip
              onClick={() => toggleSort('depth')}
              aria-label={sortLabel('pull request volume', 'depth')}
              aria-pressed={sortBy === 'depth'}
              pressed={sortBy === 'depth'}
            >
              Volume {sortBy === 'depth' && (sortOrder === 'asc' ? '↑' : '↓')}
            </ControlChip>
            <ControlChip
              onClick={() => toggleSort('date')}
              aria-label={sortLabel('recent activity', 'date')}
              aria-pressed={sortBy === 'date'}
              pressed={sortBy === 'date'}
            >
              Recent {sortBy === 'date' && (sortOrder === 'asc' ? '↑' : '↓')}
            </ControlChip>
            <ControlChip
              onClick={() => toggleSort('repo')}
              aria-label={sortLabel('repository', 'repo')}
              aria-pressed={sortBy === 'repo'}
              pressed={sortBy === 'repo'}
            >
              Repository {sortBy === 'repo' && (sortOrder === 'asc' ? '↑' : '↓')}
            </ControlChip>
          </div>
        </div>
      </section>

      <section aria-label="Pull requests" className="mt-8 border-t border-border sm:mt-10">
        <header className="flex flex-wrap items-end justify-between gap-6 border-b border-border py-7 sm:py-9">
          <div>
            <h2 className="text-2xl font-medium tracking-[-0.035em] text-text-primary sm:text-3xl">
              {activeRepository?.name ?? (activeOrganization ? `${activeOrganization.name} repositories` : 'Every repository')}
            </h2>
            <p className="mt-3 font-mono text-label uppercase tracking-label text-text-muted">
              {filteredPRs.length} pull requests / {repositoryGroups.length} {repositoryGroups.length === 1 ? 'repository' : 'repositories'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {activeRepository && (
              <button
                type="button"
                onClick={() => {
                  selectRepository(null);
                  focusSearch();
                }}
                className="min-h-11 rounded-control border border-accent bg-accent-muted px-4 font-mono text-label uppercase tracking-label text-accent transition-transform duration-fast ease-snap active:scale-[0.97]"
              >
                Clear {activeRepository.name.split('/')[1]} ×
              </button>
            )}
            {activeOrganization && (
              <button
                type="button"
                onClick={() => {
                  selectOrganization(null);
                  focusSearch();
                }}
                className="min-h-11 rounded-control border border-border-strong px-4 font-mono text-label uppercase tracking-label text-text-secondary transition-[border-color,color,transform] duration-fast ease-snap hover:border-accent hover:text-accent active:scale-[0.97]"
              >
                Clear {activeOrganization.name} ×
              </button>
            )}
          </div>
        </header>
        {loading ? (
          <div role="status" aria-label="Loading pull requests">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="grid animate-pulse gap-4 border-b border-border py-6 md:grid-cols-[5rem_7rem_minmax(0,1fr)_10rem_2.75rem] md:px-6">
                <div className="h-4 bg-surface-strong" />
                <div className="h-8 bg-surface" />
                <div className="space-y-2">
                  <div className="h-5 w-4/5 bg-surface-strong" />
                  <div className="h-4 w-full bg-surface" />
                </div>
                <div className="h-8 bg-surface" />
                <div className="h-9 w-9 border border-border bg-surface" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div role="alert" className="border-b border-border py-10 text-status-closed">
            <p className="font-mono text-xs uppercase tracking-label">{error}</p>
          </div>
        ) : filteredPRs.length === 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-5 border-b border-border py-10">
            <p className="text-text-secondary">No pull requests match this search or filter.</p>
            <button
              type="button"
              onClick={resetControls}
              className="min-h-11 rounded-control border border-border px-4 font-mono text-label uppercase tracking-label text-text-primary transition-[border-color,color,background-color,transform] duration-150 active:scale-[0.97] hover:border-accent hover:text-accent"
            >
              Reset to all
            </button>
          </div>
        ) : (
          <div className="lg:grid lg:grid-cols-[18rem_minmax(0,1fr)]">
            <details ref={mobileDetailsRef} className="group border-b border-border lg:hidden [&>summary::-webkit-details-marker]:hidden">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-4 font-mono text-label uppercase tracking-label text-text-primary">
                <span className="min-w-0 truncate">{activeRepository ? activeRepository.name : `Repository index / ${repositories.length}`}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-text-muted transition-transform duration-[250ms] group-open:rotate-180" />
              </summary>
              <div className="grid transition-[grid-template-rows] duration-[250ms] ease-snap [grid-template-rows:0fr] group-open:[grid-template-rows:1fr]">
                <div className="overflow-hidden">
                  <div className="max-h-[38svh] overflow-y-auto overscroll-contain border-t border-border">
                    {renderRepositoryIndex()}
                  </div>
                </div>
              </div>
            </details>

            <aside className="hidden border-r border-border lg:block">
              <div className="sticky top-28 max-h-[calc(100svh-8rem)] overflow-y-auto overscroll-contain">
                <div className="border-b border-border px-4 py-4">
                  <p className="font-mono text-label uppercase tracking-label text-text-muted">Repository index / {repositories.length.toString().padStart(2, '0')}</p>
                </div>
                {renderRepositoryIndex()}
              </div>
            </aside>

            <div className="min-w-0">
              {repositoryGroups.map((repository) => {
                const repositoryId = `repository-${repository.name.replace(/[^a-z0-9]+/gi, '-').toLocaleLowerCase()}`;

                return (
                  <section key={repository.name} aria-labelledby={repositoryId} className="scroll-mt-24">
                    <header className="sticky top-[4.5rem] z-20 flex flex-wrap items-end justify-between gap-4 border-b border-border bg-background/95 px-4 py-4 backdrop-blur-xl sm:px-6 lg:top-20">
                      <div>
                        <h3 id={repositoryId} className="text-lg font-medium tracking-[-0.025em] text-text-primary sm:text-xl">{repository.name}</h3>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-label uppercase tracking-label-tight text-text-muted">
                        <span>{repository.pullRequests} PRs</span>
                        <span className="flex items-center gap-3 tabular-nums">
                          <span className="text-status-merged">M {repository.merged}</span>
                          <span className="text-status-open">O {repository.open}</span>
                          <span className="text-status-closed">C {repository.closed}</span>
                        </span>
                        <span className="hidden max-w-56 truncate xl:inline">{repository.languages.join(' / ')}</span>
                      </div>
                    </header>

                    <ul>
                      <AnimatePresence mode="popLayout" initial={false}>
                      {repository.prs.map((pr, index) => {
                        const number = pr.url.split('/').filter(Boolean).at(-1);
                        const branch = index === repository.prs.length - 1 ? '└─' : '├─';
                        const totalChanges = pr.additions + pr.deletions;
                        const additionsWidth = totalChanges ? (pr.additions / totalChanges) * 100 : 0;
                        const deletionsWidth = totalChanges ? (pr.deletions / totalChanges) * 100 : 0;

                        return (
                          <motion.li
                            key={pr.url}
                            layout={!shouldReduceMotion}
                            initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, transition: { duration: shouldReduceMotion ? 0 : 0.12 } }}
                            transition={{
                              layout: { duration: shouldReduceMotion ? 0 : 0.32, ease: [0.23, 1, 0.32, 1] },
                              opacity: { duration: shouldReduceMotion ? 0 : 0.18, delay: Math.min(index * 0.015, 0.15) },
                              y: { duration: shouldReduceMotion ? 0 : 0.18, delay: Math.min(index * 0.015, 0.15) },
                            }}
                            className="group border-b border-border transition-colors hover:bg-surface"
                          >
                            <a
                              href={pr.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Open ${pr.title} on GitHub`}
                              className="grid grid-cols-[auto_minmax(0,1fr)_2.5rem] gap-x-3 gap-y-3 px-4 py-4 sm:px-6 md:grid-cols-[5rem_7rem_minmax(0,1fr)_minmax(9rem,0.35fr)_2.5rem] md:items-center md:gap-5"
                            >
                              <span className="flex items-center gap-2 font-mono text-label tabular-nums tracking-label-tight text-text-muted">
                                <span aria-hidden="true">{branch}</span>
                                <span className="text-text-secondary">#{number}</span>
                              </span>

                              <span className="flex items-center gap-3 md:block">
                                <span className={`block font-mono text-label uppercase tracking-label ${statusClass(pr.status)}`}>{pr.status}</span>
                                <span className="block font-mono text-label uppercase tracking-label-tight text-text-muted md:mt-1.5">{pr.date}</span>
                              </span>

                              <span className="col-span-3 min-w-0 md:col-span-1">
                                <span className="block text-base font-medium leading-6 tracking-[-0.018em] text-text-primary transition-colors group-hover:text-accent sm:text-lg">{pr.title}</span>
                                <span className="mt-1.5 block overflow-hidden text-ellipsis whitespace-nowrap text-sm leading-5 text-text-secondary">{cleanDescription(pr.description)}</span>
                              </span>

                              <span className="col-span-2 flex flex-wrap items-center gap-x-3 gap-y-1 md:col-span-1 md:block">
                                <span className="flex gap-2 font-mono text-label tabular-nums">
                                  <span className="text-status-open">+{pr.additions.toLocaleString()}</span>
                                  <span className="text-status-closed">−{pr.deletions.toLocaleString()}</span>
                                </span>
                                <span aria-hidden="true" className="mt-1.5 flex h-0.5 w-16 overflow-hidden bg-border">
                                  <span className="h-full bg-status-open" style={{ width: `${additionsWidth}%` }} />
                                  <span className="h-full bg-status-closed" style={{ width: `${deletionsWidth}%` }} />
                                </span>
                                <span className="font-mono text-label uppercase tracking-label-tight text-text-muted md:mt-2 md:block md:truncate">{pr.languages.slice(0, 2).join(' / ')}</span>
                              </span>

                              <span className="col-start-3 row-start-1 flex h-10 w-10 items-center justify-center justify-self-end rounded-control border border-border text-text-primary transition-[border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:border-accent group-hover:text-accent md:col-start-auto md:row-start-auto">
                                <ArrowUpRight className="h-4.5 w-4.5" />
                              </span>
                            </a>
                          </motion.li>
                        );
                      })}
                      </AnimatePresence>
                    </ul>
                  </section>
                );
              })}
            </div>
          </div>
        )}
      </section>
      </Section>
    </div>
  );
};

export default PullRequests;
