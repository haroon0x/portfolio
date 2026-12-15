export interface SelectedMerge {
  org: string;
  repo: string;
  number: number;
  url: string;
  dateLabel: string;
  dateISO: string;
  title: string;
  impact: string;
}

export const SELECTED_MERGES: SelectedMerge[] = [
  {
    org: 'Vercel Labs',
    repo: 'vercel-labs/skills',
    number: 2908,
    url: 'https://github.com/vercel-labs/skills/pull/2908',
    dateLabel: 'Dec 1, 2026',
    dateISO: '2026-12-01',
    title: 'Migrate global locks instead of discarding them',
    impact:
      'Keeps v1 and v2 lock entries visible after migration, so list, remove, and update no longer start from an empty lock file.',
  },
  {
    org: 'Kubeflow',
    repo: 'kubeflow/mcp-server',
    number: 413,
    url: 'https://github.com/kubeflow/mcp-server/pull/413',
    dateLabel: 'Oct 18, 2026',
    dateISO: '2026-10-18',
    title: 'Add a review-changes skill for pre-PR self-review',
    impact:
      'Ported the skill from kubeflow/trainer and adapted it so contributors can run a structured self-review before opening a pull request.',
  },
  {
    org: 'Supermemory',
    repo: 'supermemoryai/supermemory',
    number: 1202,
    url: 'https://github.com/supermemoryai/supermemory/pull/1202',
    dateLabel: 'Jul 5, 2026',
    dateISO: '2026-07-05',
    title: 'Coerce limit and offset in AI SDK tool schemas',
    impact:
      'Stops searchMemories and documentList tool calls from failing validation when a model sends limit or offset as strings.',
  },
];
