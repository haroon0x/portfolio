import { useEffect, useMemo, useState } from 'react';
import { curatePRData, loadPRData, type PRData } from '../data/prData';
import { ActionLink, MonoLabel, Section, Text } from '../ds';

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

  return (
    <Section aria-labelledby="open-source-proof-title" className="border-b border-border py-6 sm:py-8">
      <h2 id="open-source-proof-title" className="sr-only">
        Open source
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-5">
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
          <ProofStat value={data?.total} label="pull requests" loading={loading} />
          <ProofStat value={data?.merged} label="merged" loading={loading} />
          <ProofStat value={scope?.repositories} label="repositories" loading={loading} />
          <ProofStat value={scope?.organizations} label="organizations" loading={loading} />
        </div>

        <div className="flex flex-wrap items-center gap-x-7 gap-y-2">
          <Text size="sm" tone="muted" className="max-w-xs">
            Kubeflow, Supermemory, Gemma Facet, and more.
          </Text>
          <ActionLink to="/pull-requests" size="sm" tone="primary" hover="accent">
            Open-source archive
          </ActionLink>
        </div>
      </div>

      {error && (
        <Text role="status" size="sm" tone="muted" className="mt-3">
          Contribution data is temporarily unavailable.
        </Text>
      )}
    </Section>
  );
}

function ProofStat({ value, label, loading }: { value?: number; label: string; loading: boolean }) {
  return (
    <p className="flex items-baseline gap-2.5">
      <span
        aria-busy={loading}
        className="text-2xl font-medium tabular-nums tracking-[-0.04em] text-text-primary"
      >
        {value ?? '--'}
      </span>
      <MonoLabel as="span" size="sm" tracking="tight">
        {label}
      </MonoLabel>
    </p>
  );
}
