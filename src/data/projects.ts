export interface ProjectStep {
  title: string;
  detail: string;
}

export interface ProjectPreview {
  image: string;
  alt: string;
  label: string;
}

export interface ProjectVisual {
  poster: string;
  video?: string;
  alt: string;
  caption: string;
  label: string;
}

export interface Project {
  slug: string;
  order: string;
  title: string;
  kicker: string;
  description: string;
  headline: string;
  intro: string;
  stack: string[];
  status: string;
  preview?: ProjectPreview;
  visual?: ProjectVisual;
  links: {
    repo: string;
    demo?: string;
    demoLabel?: string;
  };
  problem: {
    title: string;
    paragraphs: string[];
  };
  architecture: {
    title: string;
    intro: string;
    steps: ProjectStep[];
    note: string;
  };
  decision: {
    title: string;
    paragraphs: string[];
    buys: string;
    costs: string;
  };
  artifact: {
    title: string;
    paragraphs: string[];
    label: string;
    code: string;
    caption: string;
    link?: {
      href: string;
      label: string;
    };
  };
  limits: string[];
}

export interface ProjectSummary {
  title: string;
  description: string;
  stack: string[];
  href: string;
  status?: string;
}

export const FEATURED_PROJECTS: Project[] = [
  {
    slug: 'seen',
    order: '01',
    title: 'Seen',
    kicker: 'Local-first screen memory',
    description: 'Your screen, remembered locally. Searchable window text with cited answers and no screenshots.',
    headline: 'Your screen, remembered locally. No screenshots required.',
    intro:
      'Seen is a desktop screen memory: a Windows capture agent reads the foreground window through UI Automation, sends redacted text over authenticated loopback, and stores it in one SQLite file. Search, Ask, a timeline, a wiki, and read-only MCP tools all read from that same local memory.',
    stack: ['TypeScript', 'Bun', 'SQLite', 'MCP'],
    status: 'v0.1.2',
    preview: {
      image: '/media/seen/poster.jpg',
      alt: 'Seen desktop app in the Ask view, showing a question and a local-recall answer with cited frames.',
      label: '36-second tour',
    },
    visual: {
      poster: '/media/seen/poster.jpg',
      video: '/media/seen/seen-demo.mp4',
      alt: 'Seen desktop app product tour: Today, Timeline, Search, the captured-moment canvas, Ask with local recall, and Settings.',
      caption:
        '36-second product tour, recorded from the running app with seeded fictional demo data and no model configured. No audio.',
      label: '36-second product tour',
    },
    links: {
      repo: 'https://github.com/haroon0x/seen',
    },
    problem: {
      title: 'What you saw five minutes ago is already gone.',
      paragraphs: [
        'Work moves across Slack, VS Code, a terminal, and a dozen browser tabs. Later you remember the gist, not which window held the exact error or the line that explained the fix.',
        'Screenshot tools capture pixels and cloud memory tools ask you to upload context first. Seen keeps the useful part, text, on the machine and lets you trace every answer back to the frame it came from.',
      ],
    },
    architecture: {
      title: 'Capture text, redact early, derive with citations.',
      intro:
        'A local daemon, a Windows capture agent, a SQLite store, and a web UI run on one machine. Model access is optional and configured by the user.',
      steps: [
        {
          title: 'Capture text',
          detail: 'A Windows capture agent reads the foreground app, window title, and accessible text through UI Automation.',
        },
        {
          title: 'Redact and dedupe',
          detail: 'Password fields are skipped, secrets are redacted before storage, and near-duplicate chrome is folded into one frame.',
        },
        {
          title: 'Store locally',
          detail: 'Frames land in one SQLite database with full-text search, no telemetry, and no vendor cloud.',
        },
        {
          title: 'Derive and answer',
          detail: 'Timeline, wiki facts, and Ask answers cite the frame ids behind them; search and local recall work without a model.',
        },
        {
          title: 'Read-only MCP',
          detail: 'Coding agents read the same memory through read-only MCP tools, even when the daemon is not running.',
        },
      ],
      note: 'Everything is local by default. The only outbound calls are to a model endpoint you configure yourself, and remote URLs must use HTTPS.',
    },
    decision: {
      title: 'Text instead of screenshots, local instead of cloud.',
      paragraphs: [
        'Seen stores window text, not pixels. That makes the memory searchable, small, and easy to cite, and it avoids keeping an archive of sensitive screenshots on disk. The daemon binds to 127.0.0.1 with a local API token, and the MCP surface is read-only.',
        'The cost is platform scope and a plaintext local store. Capture is Windows-only today because it relies on UI Automation, Linux has no capture agent yet, and the SQLite file is unencrypted, so full-disk encryption matters on a shared machine.',
      ],
      buys:
        'Searchable, citable memory with no screenshot archive, no vendor cloud, and model choice left to the user.',
      costs:
        'Windows-only capture today, a plaintext local database, and written answers or wiki pages need a configured model key or local Ollama.',
    },
    artifact: {
      title: 'A capture policy evaluated against pre-registered gates.',
      paragraphs: [
        'Seen evaluated its capture-identity policy before launch on 450 independently labeled frame pairs with thresholds fixed in advance. On the 140-pair holdout, the accepted policy met every gate, including 1.000 merge precision and recall, 3.1 ms p95 ingest latency, and 1.000 content retention.',
      ],
      label: 'Pre-registered evaluation / holdout',
      code: `protocol: phase1-capture-identity-v1

pairwise merge precision   1.000   gate >= 0.93
pairwise merge recall      1.000   gate >= 0.80
content retention          1.000   gate >= 0.98
ingest latency p95         3.1 ms  gate <= 50 ms
agent UIA walk p95         624 ms  gate <= 1500 ms
duplicate-row rate         0.000   gate <= 0.01
self-capture rate          0.000   gate  = 0.00`,
      caption:
        'Holdout results from eval/RESULTS.md. The authors note that the holdout was reused after one fix and that a fresh blind set is needed before claiming generalization.',
      link: {
        href: 'https://github.com/haroon0x/seen/blob/main/eval/RESULTS.md',
        label: 'Read eval/RESULTS.md',
      },
    },
    limits: [
      'Capture is Windows-only today through UI Automation. Linux has a daemon and web UI, but no capture agent yet.',
      'The local database is plaintext, so use full-disk encryption on a shared machine. The API binds to loopback only and requires a token.',
      'Without a model key, Ask returns retrieved evidence instead of a written answer, and wiki pages wait for a configured model.',
    ],
  },
  {
    slug: 'wake-ai',
    order: '02',
    title: 'Wake AI',
    kicker: 'On-device AI memory',
    description: 'Private, searchable AI memory for Android.',
    headline: 'Private, searchable memory for what your phone already saw.',
    intro:
      'Wake captures useful text from notifications and the visible screen, keeps it on the device, and answers questions about it with citations. It stores text, never screenshots or pixels.',
    stack: ['Kotlin', 'Jetpack Compose', 'Room + FTS4', 'Gemma'],
    status: 'Android app',
    links: {
      repo: 'https://github.com/haroon0x/Wake-ai',
    },
    problem: {
      title: 'The memory is there. The source is gone.',
      paragraphs: [
        'Important details arrive through notifications, chat threads, and screens, then disappear into whichever app showed them. Later you remember the decision, not the exact words, app, or conversation.',
        'Wake turns that stream into a private, searchable memory that stays on the phone and cites where each answer came from.',
      ],
    },
    architecture: {
      title: 'Capture locally, retrieve locally, answer with evidence.',
      intro:
        'Wake separates capture, storage, retrieval, and generation so the answer model only sees the memories that matter to the current question.',
      steps: [
        {
          title: 'Capture text',
          detail: 'Notification text and visible screen text enter through Android listeners.',
        },
        {
          title: 'Guard and clean',
          detail: 'Sensitive apps and password fields are blocked; duplicates are removed and captures grouped into sessions.',
        },
        {
          title: 'Store and embed',
          detail: 'Text, metadata, and a local embedding land in Room alongside an FTS4 keyword index.',
        },
        {
          title: 'Hybrid retrieval',
          detail: 'A question combines keyword search, cosine similarity, and time, app, sender, and recency filters.',
        },
        {
          title: 'Cited answer',
          detail: 'Relevant evidence goes to local Gemma or authenticated Wake Cloud; proposed actions wait for approval.',
        },
      ],
      note: 'The flow follows the repository README and docs/ARCHITECTURE.md. The app stores text, not images.',
    },
    decision: {
      title: 'Local embeddings instead of a cloud vector store.',
      paragraphs: [
        'Wake embeds memories on the device with the bundled Universal Sentence Encoder through MediaPipe TextEmbedder. Semantic search is combined with FTS4 so exact names and app-specific terms still match.',
        'The tradeoff is deliberate: retrieval works offline, raw memories stay local, and there is no per-query vector service to pay for. In exchange, embedding quality is fixed by the bundled model and the app carries the compute and size of running it on a phone.',
      ],
      buys:
        'Offline retrieval, no per-query vector cost, and raw memories stay local unless you choose Wake Cloud for an answer.',
      costs:
        'Fixed embedding quality, extra app size and compute, and the README still recommends benchmarking representative queries on real devices.',
    },
    artifact: {
      title: 'The privacy boundary is a short, inspectable rule.',
      paragraphs: [
        'Sensitive destinations are excluded before a memory reaches storage. The capture layer checks package prefixes and identity keywords, and Accessibility capture skips password fields.',
      ],
      label: 'Exclusions.kt + pipeline',
      code: `// app/src/main/java/com/wake/app/capture/Exclusions.kt
blockedKeywords = ["bank", "upi", "wallet", "authenticator", "password"]

// ingestion and retrieval
notifications + visible screen text
  -> exclusions -> dedupe -> Room + FTS4 + embeddings
  -> hybrid retrieval -> cited answer (local Gemma or Wake Cloud)`,
      caption:
        'Excerpts from the Wake AI repository. The Android release build runs lint and bundle checks: ./gradlew :app:lintRelease :app:bundleRelease.',
      link: {
        href: 'https://github.com/haroon0x/Wake-ai/blob/main/app/src/main/java/com/wake/app/capture/Exclusions.kt',
        label: 'Inspect Exclusions.kt',
      },
    },
    limits: [
      'Capture depends on notification access and Android Accessibility permissions, both disclosed during first-run setup.',
      'Wake Cloud sends the question and selected memory excerpts to a Supabase function. Local and cloud engines never switch silently.',
      'The embedding choice is tuned for a working demo; test on physical devices before treating retrieval quality as final.',
    ],
  },
  {
    slug: 'deaddrop',
    order: '03',
    title: 'DeadDrop',
    kicker: 'Asynchronous coding agents',
    description: 'A local-first coding task inbox reachable from anywhere.',
    headline: 'Leave a coding task from anywhere. Come back to evidence and a patch.',
    intro:
      'DeadDrop is a self-hosted inbox for local coding agents. A task dropped in the browser is claimed by a local Go worker through outbound polling, run in a disposable Git worktree, verified by commands the worker trusts, and handed back as a receipt plus a patch.',
    stack: ['Go', 'FastAPI', 'PostgreSQL', 'Git worktrees'],
    status: 'Pre-1.0',
    links: {
      repo: 'https://github.com/haroon0x/DeadDrop',
      demo: 'https://deaddrop-owhs.onrender.com/',
      demoLabel: 'Live demo',
    },
    problem: {
      title: 'Unattended agents should not gamble with your working checkout.',
      paragraphs: [
        'Coding agents are useful when you can walk away. Pointing one at a live working copy risks dirty edits and untracked files, and a browser has no safe way to reach a laptop behind a firewall.',
        'DeadDrop separates coordination from execution: a durable server queue on one side, a local worker that only dials out on the other, and a human decision before anything reaches the repository.',
      ],
    },
    architecture: {
      title: 'A control plane for tasks, an execution plane for code.',
      intro:
        'The server tracks jobs, attempts, leases, and artifacts. The worker owns every connection, maps safe aliases to local repositories, and processes one job at a time.',
      steps: [
        {
          title: 'Drop a task',
          detail: 'A browser form writes a job into PostgreSQL through the FastAPI control plane.',
        },
        {
          title: 'Poll outbound',
          detail: 'The local Go worker claims work over outbound HTTPS using a lease and a heartbeat.',
        },
        {
          title: 'Isolate the tree',
          detail: 'A detached worktree starts at committed HEAD; dirty and untracked files stay out of the job.',
        },
        {
          title: 'Verify and capture',
          detail: 'An agent works in the worktree, then the worker runs trusted checks and captures the diff.',
        },
        {
          title: 'Hand off proof',
          detail: 'The receipt records status, exit codes, baseline, and a binary-capable patch for human review.',
        },
      ],
      note: 'A worker that loses its lease is fenced from writing results. Terminal payloads are spooled locally and replayed if delivery fails.',
    },
    decision: {
      title: 'Outbound polling and human review, by design.',
      paragraphs: [
        'The worker never listens for inbound connections, so a laptop needs no open port, tunnel, or firewall rule, and the server never learns the absolute repository path.',
        'Passing checks still does not authorize a merge. DeadDrop stops at a receipt and a .patch file that you inspect and apply yourself, because green checks are evidence, not permission.',
      ],
      buys:
        'No inbound surface on the developer machine, recovery from sleep or crashes through leases, and a review gate before code reaches a branch.',
      costs:
        'Polling adds latency, and acceptance stays manual. DeadDrop isolates Git state, not the operating system, so the worker still needs a dedicated account and a real sandbox for untrusted code.',
    },
    artifact: {
      title: 'A reproducible proof loop with no API key.',
      paragraphs: [
        'The repository bundles a deliberately failing Python project and a deterministic mock agent. Starting the Compose stack and running one worker command proves the full path from queued task to passing verification and a downloadable patch.',
      ],
      label: 'README quickstart',
      code: `# 1. Start the control plane
docker compose up -d --build

# 2. Run a worker against the bundled demo repo
cd worker && go build -trimpath -o deaddrop-worker .
./deaddrop-worker run --server http://localhost:8000 \\
  --token "$WORKER_TOKEN" --manifest deaddrop.manifest.example.json --agent mock

# 3. Drop "Fix app.py so add returns a + b."
# Expected receipt: python -m pytest -> PASSED, exit 0
# The patch is ready to download; the source checkout is unchanged.`,
      caption:
        'From the DeadDrop README. Server, worker, migrations, and the full end-to-end flow are exercised in CI.',
    },
    limits: [
      'Pre-1.0 and built for local evaluation by individual developers or small trusted teams.',
      'Git worktrees protect repository state, not the host. An agent can still use the worker account filesystem, network, and credentials.',
      'DeadDrop never auto-commits, pushes, merges, or applies patches. Review is part of the workflow.',
    ],
  },
  {
    slug: 'zyquor',
    order: '04',
    title: 'Zyquor',
    kicker: 'Local-first publishing workflow',
    description: 'A local-first X posting assistant with grounded drafts and a review queue.',
    headline: 'A review queue between a model and your X account.',
    intro:
      'Zyquor turns an idea or a fresh source into a grounded draft, puts it in a review queue, and posts through a dedicated Chrome profile you control. The backend, worker, browser layer, and tray app are a Rust workspace; SQLite and the React UI stay on your machine.',
    stack: ['Rust', 'TypeScript', 'SQLite', 'Tauri / Chrome CDP'],
    status: 'Local-first desktop',
    links: {
      repo: 'https://github.com/haroon0x/zyquor',
    },
    problem: {
      title: 'Automation gets risky at the moment of publishing.',
      paragraphs: [
        'A drafting assistant that posts on its own can invent a number, drop a source link, or fire twice after a timeout. Those mistakes are public and hard to undo.',
        'Zyquor keeps the convenience of generated drafts and scheduled delivery while making the risky parts explicit: the model writes candidate text only, deterministic rules screen drafts, every draft lands in a review queue, posting uses a dedicated Chrome profile, and failed external posts are not retried automatically because a failed browser run may still have reached X.',
      ],
    },
    architecture: {
      title: 'Candidates in, reviewed drafts out, browser writes behind flags.',
      intro:
        'The Rust API, background worker, browser crate, and Tauri tray app run on one machine alongside SQLite and the React renderer. Browser actions are isolated from generation so a failed draft never reaches the account.',
      steps: [
        {
          title: 'Idea or source',
          detail: 'A topic, batch idea, or fresh source packet becomes the input for generation.',
        },
        {
          title: 'Candidate text only',
          detail: 'An LLM provider returns candidate text; it never browses, schedules, ranks, or posts.',
        },
        {
          title: 'Quality screen',
          detail: 'Deterministic rules score each candidate; recaps, slop, and internal leaks are rejected.',
        },
        {
          title: 'Review queue',
          detail: 'A person edits, selects, and approves a draft, or an explicitly enabled gate approves it.',
        },
        {
          title: 'Gated browser post',
          detail: 'The worker drives a dedicated Chrome profile over CDP to X compose and clicks Post only behind explicit flags.',
        },
      ],
      note: 'The backend, worker, browser crate, and desktop shell are Rust. The React UI is the only non-Rust artifact, and state lives in local SQLite.',
    },
    decision: {
      title: 'Keep the model at the draft boundary.',
      paragraphs: [
        'The LLM boundary is enforced in code: generation packages only return text. Scheduling, ranking, browser automation, and the post decision live elsewhere and are independently gated.',
        'Browser prepare and the final Post click are off by default in separate environment flags. Enabling prepare still inserts text into X compose and stops before clicking Post, so the riskiest action stays a deliberate opt-in.',
      ],
      buys:
        'Local SQLite state, deterministic quality enforcement, dedicated Chrome profiles, and explicit opt-in for every real external write.',
      costs:
        'Posts still need human approval unless an autopost gate is deliberately enabled, and browser automation stays deliberately slow because it drives the real X web app through a dedicated profile.',
    },
    artifact: {
      title: 'Safety rules that survive as tests and defaults.',
      paragraphs: [
        'The repository keeps platform tests for account profile guards, core state transitions, reply handling, generation prompts, and tweet quality. The quality suite rejects recap threads, AI-slop phrasing, internal leaks, and incomplete text while rewarding concrete technical posts.',
      ],
      label: 'Safety defaults / test targets',
      code: `safety defaults:
  ZYQUOR_ENABLE_BROWSER_PREPARE=0    # real browser prepare disabled
  ZYQUOR_ENABLE_BROWSER_POST=0       # final Post click disabled
  dedicated profile under profiles/  # never an everyday Chrome profile

LLM boundary:
  candidate text only -> scoreTweetQuality (floor 7.0)
  -> review queue -> job -> Chrome CDP -> X compose -> explicit Post

failed external post jobs are not auto-retried`,
      caption:
        'Defaults from the Zyquor README. Guard tests live in crates/zyquor-accounts/tests/profile_guard.rs, crates/zyquor-core/tests/state_transitions.rs, and crates/zyquor-generation/tests/quality.rs.',
      link: {
        href: 'https://github.com/haroon0x/zyquor/blob/master/crates/zyquor-generation/tests/quality.rs',
        label: 'Read the quality test suite',
      },
    },
    limits: [
      'The desktop app runs the API, worker, and UI in one process. Windows is the primary target; macOS and Linux desktop paths are newer, and builds are unsigned unless signing secrets are configured.',
      'A dedicated Chrome profile must be signed in to X once by hand, and browser prepare and Post clicks stay off until enabled one at a time.',
      'Failed external post jobs are never auto-retried; check history before trying again.',
    ],
  },
  {
    slug: 'herald',
    order: '05',
    title: 'Herald',
    kicker: 'Local-first communication agent',
    description: 'A local-first communication agent that sends only after explicit approval.',
    headline: 'An agent that can read your mail and still cannot speak for you.',
    intro:
      'Herald turns a plain-language instruction into one typed action on your own communications. The model only proposes an operation; Rust validates it, policy decides what is allowed, and every outbound message waits as an exact body with a SHA-256 hash until you run herald approve.',
    stack: ['Rust', 'SQLite', 'Maildir / SMTP', 'Local LLM'],
    status: 'v1.0',
    links: {
      repo: 'https://github.com/haroon0x/herald',
    },
    problem: {
      title: 'An inbox agent holds the keys to your voice.',
      paragraphs: [
        'Giving a model access to email or chat means giving it an account that can speak as you. A prompt injection buried in a message, an ambiguous target, or a timeout after send is enough to cause real harm.',
        'Herald treats the trust boundary as the product: one small typed core decides what is allowed, the model never touches a provider, and outbound actions stop for human approval.',
      ],
    },
    architecture: {
      title: 'The model proposes. Rust disposes.',
      intro:
        'Planning, validation, authorization, storage, and execution are separate steps. A value that has not climbed the type ladder cannot reach a provider.',
      steps: [
        {
          title: 'Instruction',
          detail: 'A plain-language request enters the CLI or the loopback browser UI.',
        },
        {
          title: 'Plan',
          detail: 'A rules router handles common commands; a grammar-constrained local classifier covers misses.',
        },
        {
          title: 'Validate',
          detail: 'Untrusted JSON becomes a closed Action enum; unknown fields and missing targets fail closed.',
        },
        {
          title: 'Approve',
          detail: 'Sends become pending approvals with provider, resolved thread, exact body, hash, and expiry.',
        },
        {
          title: 'Execute and verify',
          detail: 'herald approve re-resolves the thread, checks the hash, sends with an idempotency token, and verifies.',
        },
      ],
      note: 'SQLite stores message metadata, actions, audit events, and pending approvals. Retrieved message text is wrapped as untrusted data.',
    },
    decision: {
      title: 'Let the model classify, never decide.',
      paragraphs: [
        'The local classifier does one narrow job: pick one of seven operations, a clarification flag, a target phrase, and a question. It emits JSON, never a tool call or provider selector.',
        'Because the model never holds intent, permissions, and wording in one request, a small 0.8B model is enough. Validation, target resolution, policy, and execution stay in testable Rust.',
      ],
      buys:
        'Prompt injection in message text cannot name an operation or reach a provider, and the safety properties can be tested without a mail server, model, or filesystem.',
      costs:
        'Planning is narrower than a general agent and sends are never automatic. Rules-only mode covers common commands but not free-form phrasing.',
    },
    artifact: {
      title: 'A 42-case eval set and a demo that refuses to guess.',
      paragraphs: [
        'The repository ships a 42-case command set that includes prompt-injection and ambiguity cases, plus an in-memory fake provider that runs the full approval loop with no network or model.',
      ],
      label: 'README demo / fake provider',
      code: `$ herald ask 'Reply to the latest from Alex Founder, send exactly: "Thanks, I will review this."' --enable-send
...
Approval required
body:       Thanks, I will review this.
hash:       4f9c2b7e0d1a8c3f5e6b9d0a2c4e8f17b3d5a9c1e7f2b4d6a8c0e3f5b7d9a1c2
Nothing has been sent. To send exactly this body:
  herald approve 7f3c1a2e-9b04-4c6d-8f1a-2d5e6b7c8d90`,
      caption:
        'Excerpt from the Herald README 60-second demo. The checked-in eval harness runs with herald eval and scores the same command set.',
      link: {
        href: 'https://github.com/haroon0x/herald/blob/master/eval/commands.json',
        label: 'Inspect eval/commands.json',
      },
    },
    limits: [
      'v1.0 ships the demo and Maildir providers, approval queue, reconciliation, and JSON output. X and IMAP adapters are newer and marked unreleased.',
      'The X write path and live IMAP have not been validated against production accounts; Maildir and SMTP are covered by the automated suite.',
      'A remote model backend is opt-in and disclosed by herald doctor. Local inference is the default, not a guarantee if you configure a hosted endpoint.',
    ],
  },
];

export const OTHER_PROJECTS: ProjectSummary[] = [
  {
    title: 'Notice AI',
    description: 'Evidence-first audits of how machines read public pages.',
    stack: ['TypeScript', 'Playwright', 'LLMs'],
    href: 'https://noticeai.dev',
    status: 'Archived',
  },
  {
    title: 'OutSync',
    description: 'A work-in-progress Go implementation of the transactional outbox pattern with Postgres and Redis.',
    stack: ['Go', 'PostgreSQL', 'Redis'],
    href: 'https://github.com/haroon0x/OutSync',
    status: 'In progress',
  },
  {
    title: 'Containerized Agent',
    description: 'Natural-language tasks in isolated containers.',
    stack: ['Docker', 'FastAPI', 'Python'],
    href: 'https://github.com/haroon0x/Containerized-agent',
  },
  {
    title: 'neighbourd',
    description: 'LAN discovery and pairing for local AI agents. No broker, no cloud.',
    stack: ['Go', 'mDNS', 'MCP'],
    href: 'https://github.com/haroon0x/neighbourd',
  },
  {
    title: 'Meeting Scheduling Agent',
    description: 'Local scheduling agent that books real Google Calendar events.',
    stack: ['Python', 'Google Calendar', 'OpenRouter'],
    href: 'https://github.com/haroon0x/brace-scheduling-agent',
  },
  {
    title: 'Notion Agent Bridge',
    description: 'A Chrome sidepanel that lets a local agent edit Notion pages.',
    stack: ['Python', 'Chrome Extension', 'opencode'],
    href: 'https://github.com/haroon0x/notion-agent-bridge',
  },
  {
    title: 'CrawlWise',
    description: 'Structured extraction across thousands of domains.',
    stack: ['TypeScript', 'React', 'AI/ML'],
    href: 'https://crawlwise.netlify.app/',
  },
  {
    title: 'PromoAgent',
    description: 'Community outreach, written and shipped by agents.',
    stack: ['Python', 'LangGraph', 'Marketing'],
    href: 'https://promoagent.onrender.com/',
  },
  {
    title: 'Percolation Hypotheses',
    description: 'Hypothesis generation for computational research.',
    stack: ['Python', 'NLP', 'Research'],
    href: 'https://percolation-hypotheses.onrender.com/',
  },
  {
    title: 'Neural Network From Scratch',
    description: 'Deep learning fundamentals from first principles.',
    stack: ['Python', 'ML Fundamentals'],
    href: 'https://github.com/haroon0x/NNFromScratch',
  },
  {
    title: 'YOLOv11 Person Detection',
    description: 'Person-only YOLOv11 detection on VisDrone, optimized for NVIDIA Jetson Nano edge deployment.',
    stack: ['Python', 'YOLOv11', 'TensorRT', 'Jetson Nano'],
    href: 'https://github.com/haroon0x/y11-rfdetr',
  },
  {
    title: 'AWS Distributed Inference',
    description: 'Private AWS worker mesh exposing a JSON inference API through a public gateway.',
    stack: ['Terraform', 'AWS', 'TypeScript', 'Python'],
    href: 'https://github.com/haroon0x/aws-distributed-inference',
  },
];

export const PROJECT_COUNT = FEATURED_PROJECTS.length + OTHER_PROJECTS.length;

export function getProject(slug: string | undefined) {
  return FEATURED_PROJECTS.find((project) => project.slug === slug);
}
