import { useEffect, useMemo, useState } from 'react';
import { loadPRData, curatePRData, type PRData } from '../data/prData';
import { ActionLink, Heading, MonoLabel, Section, StatValue, Text } from '../ds';

export default function OpenSourceProof({ initialData }: { initialData?: PRData }) {
  const [rawData, setRawData] = useState<PRData | null>(initialData ?? null);
  const [loading, setLoading] = useState(!initialData);
  const [error, setError] = useState(false);
  const data = useMemo<PRData | null>(() => (rawData ? curatePRData(rawData) : null), [rawData]);

  useEffect(() => {
    if (initialData) return undefined;
    let active = true;

    loadPRData()
      .then((prData) => {
        if (active) setRawData(prData);
      })
      .catch((error: unknown) => {
        if (!active) return;
        console.error('Error loading contribution data:', error);
        setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [initialData]);

  const scope = useMemo(() => {
    if (!data) return null;
    const repositories = new Set(data.prs.map((pr) => pr.repo));
    const organizations = new Set([...repositories].map((repo) => repo.split('/')[0]));
    return { repositories: repositories.size, organizations: organizations.size };
  }, [data]);

  const topOrganizations = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    for (const pr of data.prs) {
      const org = pr.repo.split('/')[0];
      counts.set(org, (counts.get(org) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 3);
  }, [data]);

  return (
    <Section aria-labelledby="open-source-proof-title">
      <div className="grid border-y border-border lg:grid-cols-[minmax(14rem,0.8fr)_minmax(0,1.2fr)]">
        <div className="border-b border-border py-7 lg:border-b-0 lg:border-r lg:pr-10">
          <Heading level={2} size="section" id="open-source-proof-title" className="max-w-sm">
            Work visible in public.
          </Heading>
          {topOrganizations.length > 0 && (
            <ul className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-label-xs uppercase tracking-label-wide text-text-muted">
              <li aria-hidden="true">Depth:</li>
              {topOrganizations.map(([org, count], index) => (
                <li key={org} className="inline-flex items-center gap-2">
                  {index > 0 && <span aria-hidden="true" className="text-border-strong">/</span>}
                  <ActionLink
                    to={`/pull-requests?org=${encodeURIComponent(org)}`}
                    size="sm"
                    tone="muted"
                    arrow="none"
                    hover="accent"
                    className="min-h-0 gap-1"
                  >
                    {org} ({count})
                  </ActionLink>
                </li>
              ))}
            </ul>
          )}
          {error && (
            <Text role="status" size="sm" tone="muted" className="mt-3">
              Contribution data is temporarily unavailable.
            </Text>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4">
          <ProofStat value={data?.total} label="Pull requests" loading={loading} />
          <ProofStat value={data?.merged} label="Merged" loading={loading} />
          <ProofStat value={scope?.repositories} label="Repositories" loading={loading} />
          <div className="flex min-h-28 flex-col justify-between border-l border-t border-border p-5 sm:border-t-0 sm:p-6">
            <StatValue loading={loading}>{scope?.organizations ?? '--'}</StatValue>
            <ActionLink
              to="/pull-requests"
              size="sm"
              tone="muted"
              hover="accent"
              className="mt-3 min-h-0 gap-1.5"
            >
              Organizations
            </ActionLink>
          </div>
        </div>
      </div>
    </Section>
  );
}

function ProofStat({ value, label, loading }: { value?: number; label: string; loading: boolean }) {
  return (
    <div className="flex min-h-28 flex-col justify-between border-l border-border p-5 first:border-l-0 sm:p-6 [&:nth-child(3)]:border-l-0 [&:nth-child(n+3)]:border-t sm:[&:nth-child(3)]:border-l sm:[&:nth-child(n+3)]:border-t-0">
      <StatValue loading={loading}>{value ?? '--'}</StatValue>
      <MonoLabel as="p" tracking="tight" className="mt-3">
        {label}
      </MonoLabel>
    </div>
  );
}
