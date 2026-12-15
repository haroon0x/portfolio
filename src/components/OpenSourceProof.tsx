import { useEffect, useMemo, useState } from 'react';
import { curatePRData, loadPRData, type PRData } from '../data/prData';
import { ActionLink, MonoLabel, Reveal, Section, Text } from '../ds';
import { StatValue } from '../ds/Stat';

const MERGED_ORG_LABELS: Array<[string, string]> = [
  ['kubeflow', 'Kubeflow'],
  ['supermemoryai', 'Supermemory'],
  ['gemma-facet', 'Gemma Facet'],
  ['vercel-labs', 'Vercel Labs'],
];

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
      .catch((loadError: unknown) => {
        if (!active) return;
        console.error('Error loading contribution data:', loadError);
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

  const mergedOrgSummary = useMemo(() => {
    if (!data) return 'Kubeflow, Supermemory, Gemma Facet, and more.';
    const mergedOwners = new Set(
      data.prs
        .filter((pr) => pr.status === 'Merged')
        .map((pr) => pr.repo.split('/')[0].toLocaleLowerCase()),
    );
    const labels = MERGED_ORG_LABELS.filter(([owner]) => mergedOwners.has(owner)).map(([, label]) => label);
    return labels.length ? `${labels.join(', ')}, and more.` : 'Open-source contributions across production systems.';
  }, [data]);

  const updatedLabel = data?.lastUpdated
    ? new Date(data.lastUpdated).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' })
    : null;

  return (
    <Section aria-labelledby="open-source-proof-title" className="border-b border-border py-10 sm:py-16">
      <h2 id="open-source-proof-title" className="sr-only">
        Open source
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-6">
        <Reveal trigger="view" amount={0.4} y={12} duration={0.7}>
          <div
            className="flex flex-wrap items-baseline gap-x-8 gap-y-3"
            aria-busy={loading || undefined}
            aria-label={loading ? 'Loading open-source statistics' : undefined}
          >
            <ProofStat value={data?.merged} label="merged PRs" loading={loading} delay={0} size="xl" />
            <ProofStat value={data?.total} label="pull requests" loading={loading} delay={120} size="lg" />
            <ProofStat value={scope?.repositories} label="repositories" loading={loading} delay={240} size="md" />
            <ProofStat value={scope?.organizations} label="organizations" loading={loading} delay={360} size="md" />
          </div>
        </Reveal>

        <Reveal trigger="view" amount={0.4} y={8} delay={0.32}>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
            <div className="max-w-xs">
              <Text size="sm" tone="muted">
                {mergedOrgSummary}
              </Text>
              {updatedLabel && (
                <p className="mt-2 font-mono text-xs text-text-muted">Updated {updatedLabel}</p>
              )}
            </div>
            <ActionLink to="/pull-requests" size="sm" tone="primary" hover="accent">
              Open-source archive
            </ActionLink>
          </div>
        </Reveal>
      </div>

      <div className="mt-3 h-5">
        {error && (
          <Text role="status" size="sm" tone="muted">
            Contribution data is temporarily unavailable.
          </Text>
        )}
      </div>
    </Section>
  );
}

function ProofStat({
  value,
  label,
  loading,
  delay,
  size,
}: {
  value?: number;
  label: string;
  loading: boolean;
  delay: number;
  size: 'md' | 'lg' | 'xl';
}) {
  return (
    <div className="flex items-baseline gap-2.5">
      {loading ? (
        <span aria-hidden="true" className="inline-block h-6 w-[2ch] animate-pulse rounded-sm bg-border sm:h-8" />
      ) : (
        <StatValue size={size} delay={delay} className="min-w-[2ch]">
          {value ?? 0}
        </StatValue>
      )}
      <MonoLabel as="span" size="sm" tracking="tight">
        {label}
      </MonoLabel>
    </div>
  );
}
