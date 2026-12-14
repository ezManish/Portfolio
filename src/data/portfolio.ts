export interface SkillItem {
  name: string;
  icon: string;
  category: 'language' | 'web' | 'backend' | 'tool' | 'hosting';
  note: string;
}

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectLink {
  label: string;
  url: string;
  primary?: boolean;
}

export interface ProjectScreenshot {
  src: string;
  caption: string;
}

export interface ProjectSpec {
  slug: string;
  name: string;
  shortTitle: string;
  subtitle: string;
  date: string;
  role: string;
  category: 'java' | 'python' | 'mobile';
  statusBadge: string;
  summary: string;
  problemStatement: string;
  architectureOverview: string;
  architectureDiagram: string;
  stack: string[];
  metrics: ProjectMetric[];
  highlights: string[];
  codeExample: {
    title: string;
    language: string;
    code: string;
  };
  benchmarkTable?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
  componentTable?: {
    caption: string;
    headers: string[];
    rows: string[][];
  };
  links: ProjectLink[];
  screenshots: ProjectScreenshot[];
  hasTrafficControlDemo?: boolean;
}

export const PROFILE = {
  name: 'Manish Kumar',
  handle: 'ezManish',
  role: 'Backend Systems Engineer & CS Undergraduate',
  location: 'Greater Noida, Uttar Pradesh, India',
  university: 'Galgotias University, Greater Noida',
  degree: 'B.Tech in Computer Science and Engineering',
  duration: '2024 – 2028',
  cgpa: '8.64',
  summary:
    'Computer Science undergraduate working with Java, Spring Boot, Python, FastAPI, C++, and SQL to build distributed rate limiters, ML narrative pipelines, and reliable backend services.',
  githubBio:
    'B.Tech CS undergrad focused on backend development. Proficient in Java, C++, Spring Boot and MySQL, deepening DSA and distributed system design.',
  portrait: '/images/profile/me.png',
  universityLogo: '/images/profile/Galgotias.png',
  resumePdf: '/files/Manish-Kumar-Resume.pdf',
  links: {
    github: 'https://github.com/ezManish',
    email: 'manishkumarmgs019@gmail.com',
    mailto: 'mailto:manishkumarmgs019@gmail.com',
    linkedin: 'https://www.linkedin.com/in/manish-kumar-16a2b932a/',
  },
};

export const SKILLS: SkillItem[] = [
  { name: 'Java', icon: '/images/skills/java.svg', category: 'language', note: 'Spring Boot services and rate limiting in TrafficControl' },
  { name: 'C++', icon: '/images/skills/cplusplus.svg', category: 'language', note: 'Data structures, algorithms, and competitive programming' },
  { name: 'C', icon: '/images/skills/c.svg', category: 'language', note: 'Systems programming and memory management' },
  { name: 'Python', icon: '/images/skills/python.svg', category: 'language', note: 'FastAPI services, data pipelines, and PDF conversion' },
  { name: 'JavaScript', icon: '/images/skills/javascript.svg', category: 'web', note: 'Browser interactions and web application tooling' },
  { name: 'HTML5', icon: '/images/skills/html5.svg', category: 'web', note: 'Semantic markup for web pages' },
  { name: 'CSS3', icon: '/images/skills/css.svg', category: 'web', note: 'Responsive layouts and theme styles' },
  { name: 'MySQL', icon: '/images/skills/mysql.svg', category: 'backend', note: 'Relational schemas and Flyway migrations in CuratiX Vault' },
  { name: 'PostgreSQL', icon: '/images/skills/postgresql.svg', category: 'backend', note: 'Persistent storage for Memoize' },
  { name: 'Spring Boot', icon: '/images/skills/springboot.svg', category: 'backend', note: 'REST APIs, access control, and reusable starters' },
  { name: 'Linux', icon: '/images/skills/linux.svg', category: 'tool', note: 'Command-line tools, shell scripts, and development workflows' },
  { name: 'Git', icon: '/images/skills/git.svg', category: 'tool', note: 'Branching, change tracking, and collaborative development' },
  { name: 'GitHub', icon: '/images/skills/github.svg', category: 'tool', note: 'Pull requests, open-source contributions, and GitHub Actions' },
  { name: 'Vercel', icon: '/images/skills/vercel.svg', category: 'hosting', note: 'Frontend hosting and deployments' },
  { name: 'Render', icon: '/images/skills/render.svg', category: 'hosting', note: 'Hosting backend services and Spring Boot applications' },
  { name: 'Photoshop', icon: '/images/skills/photoshop.svg', category: 'tool', note: 'Interface graphics and visual assets' },
];

export const CS_FUNDAMENTALS = [
  {
    title: 'Data Structures & Algorithms',
    scope: 'Trees, Graphs, Dynamic Programming, Complexity Analysis',
    evidence: '450+ problems solved across platforms · 1600+ peak LeetCode contest rating',
  },
  {
    title: 'Database Management (DBMS)',
    scope: 'Relational Schema Design, Normalization, Indexing, Query Optimization',
    evidence: 'MySQL 8.0 with Flyway migrations in CuratiX Vault; PostgreSQL in Memoize',
  },
  {
    title: 'Operating Systems & Linux',
    scope: 'Process Scheduling, Concurrency & Multithreading, Memory Management, CLI',
    evidence: 'Multi-process Python worker pools, Java concurrency leases, Red Hat Linux Fundamentals',
  },
  {
    title: 'Object-Oriented Programming (OOP)',
    scope: 'Modular Architecture, SPIs, Polymorphism, Clean Service Boundaries',
    evidence: 'Zero-dependency trafficcontrol-core library & modular Spring Boot starters',
  },
];

export const PROJECTS: ProjectSpec[] = [
  {
    slug: 'trafficcontrol',
    name: 'TrafficControl — Spring Boot Rate Limiting Framework',
    shortTitle: 'TrafficControl',
    subtitle: 'Declarative distributed rate limiting, concurrency permit leases, and adaptive load shedding for Java 21+ and Spring Boot 3.5.x',
    date: 'Oct 2026',
    role: 'Group Project · Co-Author',
    category: 'java',
    statusBadge: 'Maven Central 0.1.0 · Apache-2.0',
    summary:
      'Modular Spring Boot framework combining rate limiting, in-flight concurrency leases, client identity resolution, adaptive AIMD throttling, and live multi-node policy sync via annotations or YAML.',
    problemStatement:
      'Multi-rule endpoint protection (for example, combining a short burst limit with a sustained hourly quota and an active concurrency cap) fails atomically when implemented across separate Redis round-trips, causing rejected requests to leak quota from other rules.',
    architectureOverview:
      'TrafficControl isolates pure algorithm math inside a zero-dependency core module (trafficcontrol-core) and evaluates up to 8 rate rules plus an in-flight concurrency lease inside one atomic Redis Lua EVALSHA script (tc_decide.lua) or per-key local Caffeine lock. Lazy Redis proxies, a built-in circuit breaker, and Redis Pub/Sub policy synchronization protect distributed deployments.',
    architectureDiagram: `HTTP Request ─▶ Spring MVC Interceptor (@RateLimit / @RateLimitPolicy / YAML)
                       │
                       ▼
           Key Resolver (IP / User / API Key / SpEL)
                       │
          ┌────────────┴────────────┐
          ▼ (store: local)          ▼ (store: redis / cluster)
  trafficcontrol-store-local   trafficcontrol-store-redis
  (Caffeine + striped locks)   (Lettuce + atomic tc_decide.lua)
          │                         │
          └────────────┬────────────┘
                       ▼
        Allow + RateLimit-* Headers OR HTTP 429/503 (RFC 9457) + Micrometer`,
    stack: ['Java 21+', 'Spring Boot 3.5', 'Redis', 'Lua (EVALSHA)', 'Caffeine', 'Micrometer', 'Maven'],
    metrics: [
      { label: 'In-Process JMH', value: '3.98–4.04 ops/µs' },
      { label: 'Redis Single-Rule', value: '9,110–12,371 ops/s' },
      { label: '4-Rule Atomic Lua', value: '9,138 ops/s (p50 105.3 µs)' },
      { label: 'Algorithms', value: '5 Conforming' },
    ],
    highlights: [
      'One-annotation onboarding via @RateLimit(...), @RateLimitPolicy("name"), or YAML URL rules[].',
      'Evaluates up to 8 rate rules plus a concurrency permit lease in one atomic Redis EVALSHA execution without partial quota consumption.',
      'Five algorithms validated by a shared conformance suite: TOKEN_BUCKET, GCRA (LEAKY_BUCKET), FIXED_WINDOW, SLIDING_WINDOW_COUNTER, and SLIDING_WINDOW_LOG.',
      'Standards-compliant RFC 9457 application/problem+json errors, Legacy (X-RateLimit-*) and IETF (RateLimit-*) headers, Micrometer meters, and Actuator health.',
      'Live Admin REST API with ETag / If-Match optimistic locking, snapshot rollback, audit log, and Redis Pub/Sub multi-node sync.',
    ],
    codeExample: {
      title: 'OrderController.java',
      language: 'java',
      code: `@RestController
@RequestMapping("/api")
public class OrderController {

  // Atomic multi-rule cap: max 5/sec AND max 100/min in one evaluation
  @GetMapping("/search")
  @RateLimit(
      key = RateLimitKey.API_KEY,
      apiKeyHeader = "X-API-Key",
      rules = {
        @Limit(id = "burst", requests = 5, window = "1s", algorithm = Algorithm.GCRA),
        @Limit(id = "sustained", requests = 100, window = "1m", algorithm = Algorithm.SLIDING_WINDOW_COUNTER)
      })
  public Map<String, String> search() {
    return Map.of("status", "ok");
  }
}`,
    },
    componentTable: {
      caption: 'Published Maven Central Artifacts (io.github.ezmanish)',
      headers: ['Artifact', 'Purpose'],
      rows: [
        ['trafficcontrol-bom', 'Bill of Materials aligning all module versions (0.1.0)'],
        ['trafficcontrol-spring-boot-starter', 'Auto-configuration, MVC interceptor, Admin API & validation'],
        ['trafficcontrol-core', 'Pure-Java engine, 5 algorithms, adaptive AIMD controller & SPIs (zero external deps)'],
        ['trafficcontrol-store-local', 'Caffeine-backed in-memory RateLimitStore'],
        ['trafficcontrol-store-redis', 'Standalone Redis & Redis Cluster enforcement via Lettuce + Lua'],
        ['trafficcontrol-metrics', 'Micrometer counters/timers, Actuator gauges & structured decision logs'],
      ],
    },
    benchmarkTable: {
      caption: 'Verified Benchmark Summary (OpenJDK 21, Ryzen 5 5600H, Docker redis:7)',
      headers: ['Mode', 'Throughput', 'Latency (p50)'],
      rows: [
        ['In-Process JMH (local)', '3.98–4.04 ops/µs (~4M decisions/s)', '~0.23–0.24 µs'],
        ['Live Redis EVALSHA (single rule)', '9,110–12,371 ops/s', '78.5–102.0 µs'],
        ['Live Redis EVALSHA (4 atomic rules)', '9,138.2 ops/s', '105.3 µs (p95: 137.8 µs)'],
      ],
    },
    links: [
      { label: 'GitHub Repository', url: 'https://github.com/ezManish/spring-boot-rate-limiting-framework', primary: true },
      { label: 'Reference Docs', url: 'https://ezmanish.github.io/spring-boot-rate-limiting-framework/' },
      { label: 'Maven Central BOM', url: 'https://central.sonatype.com/artifact/io.github.ezmanish/trafficcontrol-bom' },
    ],
    screenshots: [],
    hasTrafficControlDemo: true,
  },
  {
    slug: 'traject',
    name: 'TRAJECT — Narrative Intelligence Platform',
    shortTitle: 'TRAJECT',
    subtitle: 'Social media analytics, multi-perspective narrative intelligence, and emerging trend forecasting platform built for Smart India Hackathon 2026 (PS 26152 — NTRO)',
    date: 'Sept 2026',
    role: 'Smart India Hackathon 2026 (NTRO)',
    category: 'python',
    statusBadge: 'Milestones 1–9G · 470 Tests',
    summary:
      'End-to-end deterministic OSINT platform normalizing multi-platform social streams into Snappy Apache Parquet storage, clustering semantic trends and viewpoints, and forecasting 24h/6h emerging cascades.',
    problemStatement:
      'Large-scale OSINT monitoring suffers from cross-channel duplication, opaque black-box LLM risk labels without provenance, and failure to separate an overarching topic ("Trend") from distinct ideological or community viewpoints ("Narratives").',
    architectureOverview:
      'TRAJECT decouples collection from serving via a strict 27-field CanonicalMessage contract and Snappy-compressed Parquet lakehouse. Batch ML stages compute multilingual MiniLM embeddings, HDBSCAN clusters, RoBERTa sentiment (with SQLite SHA-256 caching), and transparent 4G Priority Signal Scores, served over 11 typed FastAPI /api/v1 routers and WebSocket streams.',
    architectureDiagram: `Collectors (Telegram MTProto 70 sources · Discord · Meta Threads · JSONL Replay)
       │
       ▼
CanonicalMessage (27-field Pydantic v2) ─▶ 4-Gate Quality + First-Wins Dedup ─▶ Snappy Parquet
       │
       ▼
Batch ML Pipeline (MiniLM-L12-v2 384d + HDBSCAN + RoBERTa + 4G Scoring + Jaccard Lineage)
       │
       ├──▶ FastAPI (/api/v1/*) + Supabase JWKS RBAC ──▶ Public Portal & NTRO Analyst Console
       └──▶ WebSocket Hub (/api/v1/ws/live) ───────────▶ Aiogram 3.x Operational Alert Bot`,
    stack: ['Python 3.11+', 'FastAPI', 'Apache Parquet', 'MiniLM', 'HDBSCAN', 'WebSockets', 'React 18', 'TypeScript', 'Supabase'],
    metrics: [
      { label: 'Processed Corpus', value: '10,444+ records' },
      { label: 'Trend analysis', value: '331 trends, 712 narratives' },
      { label: 'Backtest score', value: '0.7171 ROC-AUC' },
      { label: 'Automated tests', value: '424 pytest + 46 UI' },
    ],
    highlights: [
      'Strict 27-field CanonicalMessage contract normalizing Telethon MTProto (70 sources across 9 domains), Discord, Meta Threads, and offline JSONL replay.',
      'Deterministic ML pipeline using paraphrase-multilingual-MiniLM-L12-v2 (384d), HDBSCAN + c-TF-IDF, RoBERTa/XLM-RoBERTa sentiment, and SQLite inference cache.',
      'Separates 1 Trend into 1..N stance/community-aware Narratives (331 trends → 712 narratives) with bipartite Jaccard temporal lineage and 24h/6h hybrid forecasting (P@10 0.8000).',
      'Dual-persona RBAC boundary: sanitized public portal vs Supabase JWT-protected NTRO Analyst Console with Three.js 3D globe, React Flow cascades, and live WebSocket alerts.',
    ],
    codeExample: {
      title: 'Pipeline & Serving Workflow',
      language: 'bash',
      code: `# Normalize raw JSONL into Snappy Parquet + quality audit
python -m app.storage.parquet --input ../data/raw/telegram \\
  --output ../data/processed/telegram/telegram_messages.parquet --overwrite

# Run deterministic 4A-4H ML pipeline & generate 24h emerging forecasts
python -m app.ml.pipeline.orchestrator --parquet ../data/processed/telegram/telegram_messages.parquet \\
  --output ../data/processed/telegram/telegram-analytics-artifact.json --overwrite
python scripts/run_milestone_8d_forecast.py

# Serve 11 typed /api/v1 REST routers + /api/v1/ws/live
uvicorn app.main:app --host 127.0.0.1 --port 8000`,
    },
    benchmarkTable: {
      caption: 'Operational Telemetry & Automated Verification',
      headers: ['Subsystem', 'Measured Result'],
      rows: [
        ['Telegram Corpus Coverage', '70 enabled sources across 9 domains · 10,444+ records'],
        ['Viewpoint Resolution', '331 semantic trends branched into 712 stance narratives'],
        ['6-Cutoff Walk-Forward Backtest', 'ROC-AUC 0.7171 · Precision@10 0.8000 (24h/6h horizon)'],
        ['Backend & Frontend Test Suites', '424 pytest tests (54 files) + 46 frontend integration/security tests'],
      ],
    },
    links: [
      { label: 'GitHub Repository', url: 'https://github.com/ezManish/Traject', primary: true },
    ],
    screenshots: [
      { src: '/images/projects/traject/Traject_landing.png', caption: 'Interactive Three.js 3D Globe Landing & Public Portal' },
      { src: '/images/projects/traject/Traject_dashboard.png', caption: 'NTRO Analyst Console Overview & KPI Telemetry' },
      { src: '/images/projects/traject/Traject_forcast.png', caption: '24h / 6h Emerging Trend Forecasting View' },
      { src: '/images/projects/traject/Traject_trends.png', caption: 'Semantic Trend & Multi-Narrative Explorer' },
    ],
  },
  {
    slug: 'pdf-to-images-cli',
    name: 'pdf-to-images-cli',
    shortTitle: 'pdf-to-images-cli',
    subtitle: 'High-performance Python library, CLI utility, and containerized FastAPI microservice for parallel PDF rasterization',
    date: 'Aug 2026',
    role: 'Author · PyPI Package',
    category: 'python',
    statusBadge: 'Published on PyPI · MIT',
    summary:
      'Unified Python package, CLI (pdf-to-image), and FastAPI microservice leveraging PyMuPDF and multi-core worker processes to accelerate PDF-to-image conversion up to 5.42x.',
    problemStatement:
      'Sequential single-threaded PDF rendering tools stall when converting large multi-hundred-page documents, and teams often rebuild boilerplate wrappers for CLI batches versus HTTP API uploads.',
    architectureOverview:
      'The core engine splits page ranges across N worker processes via Python multiprocessing and PyMuPDF (fitz) + Pillow with zero-copy streaming handles. The exact same conversion engine powers the importable Python module, the pdf-to-image CLI, and the FastAPI endpoints (/convert, /convert/json, /health).',
    architectureDiagram: `Input PDF ──┬──▶ CLI: pdf-to-image report.pdf --workers 8 --pages "1,3,5-10"
            ├──▶ Python API: pdf_to_images(pdf_path, fmt="png", workers=4)
            └──▶ FastAPI HTTP (/convert -> ZIP | /convert/json -> Base64)
                      │
                      ▼
       Multi-Process PyMuPDF + Pillow Worker Pool
                      │
                      ▼
       10+ Formats (PNG, JPG, WEBP, TIFF, BMP, GIF, PGM/PBM/PPM/PAM)`,
    stack: ['Python 3.8+', 'PyMuPDF', 'Pillow', 'FastAPI', 'Uvicorn', 'Docker', 'Pytest', 'GitHub Actions'],
    metrics: [
      { label: '1-Worker Time', value: '24.84s (4.55 pg/s)' },
      { label: '8-Worker Time', value: '4.59s (24.64 pg/s)' },
      { label: 'Speedup Factor', value: '5.42x' },
      { label: 'Formats', value: '10+ Image Types' },
    ],
    highlights: [
      '5.42x throughput acceleration measured on a 113-page PDF at 200 DPI (24.84s sequential → 4.59s across 8 parallel workers).',
      'Distributed as a pip-installable library (pip install pdf-to-images-cli), standalone CLI command, and Dockerized FastAPI microservice.',
      'Supports targeted page ranges (-p "1,3,5-10"), vertical page stitching (--combine), grayscale output, and interactive OpenAPI/Swagger UI.',
      'Automated Pytest test suite and GitHub Actions CI pipeline.',
    ],
    codeExample: {
      title: 'CLI & FastAPI Usage',
      language: 'bash',
      code: `# Install from PyPI and convert pages in parallel
pip install pdf-to-images-cli
pdf-to-image large_document.pdf --workers 8 --format webp --dpi 200 --progress

# Or run as a FastAPI REST microservice
uvicorn api:app --host 0.0.0.0 --port 8000
curl -X POST "http://localhost:8000/convert" -F "file=@sample.pdf" -F "workers=4" -o pages.zip`,
    },
    benchmarkTable: {
      caption: 'Empirical Benchmark on 113-Page PDF Document @ 200 DPI',
      headers: ['Worker Count', 'Mode', 'Execution Time', 'Throughput', 'Speedup'],
      rows: [
        ['1', 'Sequential', '24.84 s', '4.55 pages/sec', '1.00x (Baseline)'],
        ['2', 'Parallel (2 Workers)', '13.04 s', '8.66 pages/sec', '1.90x'],
        ['4', 'Parallel (4 Workers)', '7.06 s', '16.00 pages/sec', '3.52x'],
        ['8', 'Parallel (8 Workers)', '4.59 s', '24.64 pages/sec', '5.42x'],
      ],
    },
    links: [
      { label: 'PyPI Package', url: 'https://pypi.org/project/pdf-to-images-cli/', primary: true },
      { label: 'GitHub Repository', url: 'https://github.com/ezManish/pdf-to-images-cli' },
      { label: 'CI Workflow', url: 'https://github.com/ezManish/pdf-to-images-cli/actions/workflows/ci.yml' },
    ],
    screenshots: [
      { src: '/images/projects/pdf-to-images-cli/pdf-to-images-cli-home.jpg', caption: 'Parallel CLI execution with multi-worker throughput output' },
      { src: '/images/projects/pdf-to-images-cli/pdf-to-images-cli-benchmark.jpg', caption: 'Multi-worker performance benchmark comparison' },
      { src: '/images/projects/pdf-to-images-cli/pdf-to-images-cli-swagger-endpoint.jpg', caption: 'FastAPI Swagger OpenAPI endpoints (/convert, /convert/json)' },
    ],
  },
  {
    slug: 'curatix-vault',
    name: 'CuratiX Vault',
    shortTitle: 'CuratiX Vault',
    subtitle: 'Full-stack "One Board = One Project" command center for hackathon teams with RBAC, Firebase OIDC, Flyway & Cloudinary',
    date: 'April 2026',
    role: 'Creator · Full-Stack Architecture',
    category: 'java',
    statusBadge: 'No longer deployed · MIT',
    summary:
      'Lightweight project management platform enabling hackathon teams to manage board-scoped permissions, sync member profiles across competitions, store vault assets, and export registration CSVs.',
    problemStatement:
      'Hackathon teams repeatedly lose track of pitch decks, PRD links, repo URLs, and teammate enrollment details across scattered chats and spreadsheets every competition.',
    architectureOverview:
      'A stateless Spring Boot backend authenticates requests via Firebase OIDC ID tokens verified server-side, enforcing board-scoped RBAC across three roles (OWNER, EDITOR, VIEWER). MySQL 8.0 schema migrations are versioned with Flyway, binary assets route to Cloudinary, and the React + Vite + Zustand frontend caches server state via TanStack Query.',
    architectureDiagram: `React + Vite + Tailwind + Zustand + TanStack Query
       │  Authorization: Bearer <Firebase OIDC ID Token>
       ▼
Spring Boot REST API + Spring Security
       ├──▶ Firebase Admin SDK (JWT Verification)
       ├──▶ Board RBAC Guard (OWNER / EDITOR / VIEWER · 11-cell matrix)
       ├──▶ Hibernate / JPA + Flyway ──▶ MySQL 8.0
       └──▶ Cloudinary SDK ────────────▶ Vault Asset Storage`,
    stack: ['Java 17', 'Spring Boot', 'Spring Security', 'MySQL 8.0', 'Flyway', 'Firebase OIDC', 'Cloudinary', 'React', 'Tailwind CSS'],
    metrics: [
      { label: 'RBAC Matrix', value: '3 Roles / 11 Permissions' },
      { label: 'Auth Strategy', value: 'Stateless Firebase JWT' },
      { label: 'Schema Control', value: 'Flyway + MySQL 8' },
      { label: 'Deployment', value: 'No longer hosted' },
    ],
    highlights: [
      'Stateless Spring Boot backend with board-scoped Role-Based Access Control (OWNER, EDITOR, VIEWER) across an 11-cell permission matrix.',
      'Firebase OIDC authentication verified server-side with firebase-admin SDK on every controller endpoint.',
      'Smart cross-board member cards, UUID team invite tokens, one-click CSV enrollment exports, and Cloudinary asset vault.',
    ],
    codeExample: {
      title: 'Authenticated Board API Request',
      language: 'bash',
      code: `# Set API_BASE_URL to your local Spring Boot server
curl -X GET "$API_BASE_URL/api/boards" \\
  -H "Authorization: Bearer $FIREBASE_ID_TOKEN"`,
    },
    links: [
      { label: 'GitHub', url: 'https://github.com/ezManish/CuratiX_Vault', primary: true },
    ],
    screenshots: [
      { src: '/images/projects/curatix/curatix-home.png', caption: 'CuratiX Vault landing page' },
      { src: '/images/projects/curatix/curatix-board.png', caption: 'Project workspace board, vault files, and member cards' },
      { src: '/images/projects/curatix/curatix-login.png', caption: 'Firebase OIDC authentication screen' },
    ],
  },
  {
    slug: 'memoize',
    name: 'Memoize — LeetCode Companion Bot',
    shortTitle: 'Memoize',
    subtitle: 'Telegram-native LeetCode companion (@MemoizeLC_bot) with hybrid L1/L2 caching, AI hint routing, and SM-2 spaced repetition',
    date: 'July 2026',
    role: 'Co-Author · Caching, AI Routing & Infra',
    category: 'python',
    statusBadge: 'Live on Telegram',
    summary:
      'Asynchronous Telegram bot built with aiogram 3 and FastAPI delivering daily coding challenges, 1v1 battles, progressive multi-provider AI hints, and SuperMemo SM-2 retention scheduling.',
    problemStatement:
      'Consistent DSA practice breaks down when learners lack timely spaced revision reminders or receive full solutions instead of incremental, structured hints.',
    architectureOverview:
      'Co-authored performance, caching, AI routing, and multi-process Docker deployment packaging aiogram 3, FastAPI, and a local telegram-bot-api binary. A hybrid L1 (in-process cachetools TTLCache) + L2 (Upstash Redis) layer shields PostgreSQL and external APIs against burst traffic while multi-provider LLM routing falls back gracefully across Groq, NVIDIA Build, and OpenRouter.',
    architectureDiagram: `Telegram Users (@MemoizeLC_bot) ──▶ Local telegram-bot-api Binary (Docker)
                                          │
                                          ▼
                             aiogram 3 + FastAPI Backend
                 ┌────────────────────────┼────────────────────────┐
                 ▼                        ▼                        ▼
        Hybrid L1 / L2 Cache      Multi-Provider AI         PostgreSQL + Cron
     (TTLCache + Upstash Redis)  (Groq -> NVIDIA -> OR)   (SM-2 Spaced Repetition)`,
    stack: ['Python', 'FastAPI', 'aiogram 3', 'Redis (Upstash)', 'PostgreSQL', 'Groq AI', 'Docker'],
    metrics: [
      { label: 'Hot-Key Cache', value: '0.001ms (L1/L2)' },
      { label: 'AI Fallback Chain', value: 'Groq → NVIDIA → OpenRouter' },
      { label: 'Retention Model', value: 'SuperMemo SM-2' },
      { label: 'Bot Runtime', value: 'Local Bot API Binary' },
    ],
    highlights: [
      'Co-authored performance, hybrid L1/L2 caching (TTLCache + Upstash Redis with negative caching), AI routing, and container infrastructure.',
      'Multi-provider AI routing across Groq, NVIDIA Build, and OpenRouter delivering progressive conceptual, strategic, and pseudocode hints.',
      'SuperMemo SM-2 spaced repetition scheduling with automated cron job recovery alongside daily challenges, 1v1 battles, and leaderboards.',
    ],
    codeExample: {
      title: 'Cache & AI Fallback Flow',
      language: 'text',
      code: `Request (@MemoizeLC_bot)
  ├─ 1. Check L1 (cachetools TTLCache) ──▶ ~0.001ms hit
  ├─ 2. Check L2 (Upstash Redis + negative cache)
  ├─ 3. Query PostgreSQL / LeetCode problem metadata
  └─ 4. Route Hint Request: Groq ──(failover)──▶ NVIDIA Build ──▶ OpenRouter`,
    },
    links: [
      { label: 'Live Telegram Bot', url: 'https://t.me/MemoizeLC_bot?start', primary: true },
      { label: 'GitHub Repository', url: 'https://github.com/Charicific/memoize-tgbot' },
    ],
    screenshots: [
      { src: '/images/projects/Memoize/Memoize-home.jpeg', caption: 'Memoize Telegram bot profile (@MemoizeLC_bot)' },
      { src: '/images/projects/Memoize/Memoize-start.png', caption: 'Interactive bot session start & commands' },
      { src: '/images/projects/Memoize/Memoize-info.png', caption: 'Challenge & coaching workflow view' },
    ],
  },
  {
    slug: 'aegis',
    name: 'Aegis — Covert AI Safety System',
    shortTitle: 'Aegis',
    subtitle: 'Covert women’s safety Android application disguised as a functional calculator with AI voice detection and offline Kotlin SIM SMS dispatch',
    date: 'Dec 2025',
    role: 'Group Project · Core Safety & Mobile Integration',
    category: 'mobile',
    statusBadge: 'Android APK · Expo SDK 54',
    summary:
      'Cross-platform React Native + Kotlin safety system presenting a working arithmetic calculator disguise while orchestrating voice, motion, and covert PIN triggers with direct cellular SOS dispatch.',
    problemStatement:
      'Visible panic-button apps fail when an attacker sees the screen or blocks network access; victims need hands-free triggers and cellular SMS delivery that operates even without mobile data.',
    architectureOverview:
      'Aegis boots as an unremarkable arithmetic calculator (com.ezmanish.calculator) and unlocks safety controls on a secret PIN + = sequence. Three trigger streams (3-second Groq Whisper-large-v3 voice chunks in English/Hindi/Hinglish, accelerometer g-force detection, and manual/PIN activation) feed a Pre-SOS false-positive cancellation state machine before invoking the custom Kotlin module (expo-silent-sms) for direct Android SmsManager dispatch.',
    architectureDiagram: `Trigger: AI Voice (3s Whisper) │ Motion (Accelerometer) │ Secret PIN (=)
       │
       ▼
Pre-SOS Countdown (False-Positive Cancellation Window)
       │ (timeout / manual override)
       ▼
SOS_ACTIVE ──┬──▶ Kotlin expo-silent-sms (Android SmsManager · Works Offline)
             ├──▶ 30s Audio + Video Recording ──▶ Cloudinary Evidence SMS
             └──▶ Live GPS Coordinates + Backend Audit Sync + Twilio Fallback`,
    stack: ['React Native', 'Expo SDK 54', 'TypeScript', 'Kotlin', 'Groq Whisper-large-v3', 'Cloudinary', 'Twilio', 'Android'],
    metrics: [
      { label: 'Voice Chunk Loop', value: '3s Whisper-large-v3' },
      { label: 'Offline Dispatch', value: 'Kotlin SmsManager' },
      { label: 'Evidence Capture', value: '30s Audio + Video' },
      { label: 'Voice Languages', value: 'EN / HI / Hinglish' },
    ],
    highlights: [
      'Functional arithmetic calculator disguise (com.ezmanish.calculator) with zero visible SOS branding.',
      'Custom Kotlin native module (expo-silent-sms) dispatching SMS directly through the Android SIM subsystem without opening the SMS UI or requiring internet.',
      'Background 3-second audio chunk transcription via Groq Whisper-large-v3 recognizing English, Hindi, and Hinglish distress keywords.',
      'Pre-SOS alarm cancellation window to prevent false triggers alongside simultaneous 30s audio/video capture to Cloudinary and GPS location links.',
    ],
    codeExample: {
      title: 'SOS Runtime State Machine',
      language: 'text',
      code: `IDLE ─▶ LISTENING ─▶ TRIGGER_DETECTED ─▶ PRE_SOS (cancel window)
     ─▶ SOS_ACTIVE ─▶ RECORDING (30s) ─▶ UPLOADING (Cloudinary)
     ─▶ EVIDENCE_READY ─▶ DISPATCHED (Silent SMS + GPS) ─▶ COOLDOWN ─▶ IDLE`,
    },
    componentTable: {
      caption: 'Typical Safety Apps vs Aegis Architecture',
      headers: ['Dimension', 'Typical Safety App', 'Aegis'],
      rows: [
        ['App Disguise', 'Labeled "SOS" or "Emergency"', 'Fully functional arithmetic calculator'],
        ['Activation', 'Requires unlocking & tapping UI', 'AI Voice (Whisper), motion sensor, or secret PIN'],
        ['SMS Delivery', 'Routes only via internet backend', 'Direct Android SIM subsystem (Kotlin SmsManager)'],
        ['Offline Failover', 'Fails without mobile data', 'Dispatches cellular SOS SMS offline'],
      ],
    },
    links: [
      { label: 'GitHub Repository', url: 'https://github.com/ezManish/Aegis', primary: true },
      { label: 'APK Release', url: 'https://github.com/ezManish/Aegis/releases/latest' },
      { label: 'Architecture Spec', url: 'https://github.com/ezManish/Aegis/blob/main/Brain.md' },
    ],
    screenshots: [
      { src: '/images/projects/Aegis/Aegis-home.jpeg', caption: 'Aegis live motion monitoring and Pre-SOS safety controls' },
      { src: '/images/projects/Aegis/Aegishidden-calc.jpeg', caption: 'Covert functional calculator disguise interface' },
      { src: '/images/projects/Aegis/Aegis-contact.jpeg', caption: 'Emergency contact & SOS dispatch configuration' },
    ],
  },
];

export const OPEN_SOURCE = {
  program: "GirlScript Summer of Code (GSSoC '26)",
  rank: '#34',
  tier: 'S-Tier',
  mergedPrs: '100+',
  repoCount: 7,
  repositories: [
    { name: 'AlgoBuddy', role: 'Collaborator (Promoted from Contributor)', area: 'DSA visualization & algorithmic features' },
    { name: 'VoiceForge', role: 'Contributor', area: 'Voice synthesis enhancements & fixes' },
    { name: 'TermUI', role: 'Contributor', area: 'Terminal UI components & improvements' },
    { name: 'Story Spark AI', role: 'Contributor', area: 'AI story generation features & UI' },
    { name: 'PDF Assistant RAG', role: 'Contributor', area: 'RAG-based PDF tooling improvements' },
    { name: 'easemotion-css', role: 'Contributor (External Open Source)', area: 'Animation-first CSS framework contributed to during GSSoC (not owned by Manish)' },
    { name: 'truxify', role: 'Contributor', area: 'Feature enhancements, fixes & documentation' },
  ],
  badges: [
    { name: 'Top 100 Rank (Global #34)', image: '/images/badges/gssoc-badge-top_100.png' },
    { name: 'GSSoC Legend (Legendary Merge)', image: '/images/badges/gssoc-badge-legend.png' },
    { name: 'GSSoC Champion', image: '/images/badges/gssoc-badge-gssoc_champion.png' },
    { name: 'First Steps', image: '/images/badges/gssoc-badge-first_steps.png' },
  ],
};

export const CREDENTIALS = {
  education: {
    institution: 'Galgotias University, Greater Noida',
    degree: 'Bachelor of Technology (B.Tech) in Computer Science and Engineering',
    duration: '2024 – 2028',
    cgpa: '8.64',
    logo: '/images/profile/Galgotias.png',
  },
  dsa: {
    problemsSolved: '450+',
    leetcodeRating: '1600+',
    summary: 'Solved 450+ algorithmic problems across coding platforms with a peak LeetCode contest rating of 1600+.',
  },
  awards: [
    {
      title: 'GDG TechSprint 2026 — Winner',
      organizer: 'Google Developer Groups on Campus · Galgotias University',
      date: '10–11 Jan 2026',
      detail: 'Won TechSprint 2026 hackathon organized by GDG on Campus Galgotias University.',
      certId: 'CERT-AC5B0844-3D10-4154',
      verifyUrl: 'https://www.creadefy.com/verify/CERT-AC5B0844-3D10-4154',
      image: '/images/badges/GDG.jpg',
    },
    {
      title: 'Idea Discovery Ideathon — 1st Place Winner',
      organizer: 'Galgotias Incubation Centre (GIC)',
      date: '2026',
      detail: 'Secured 1st place pitching technological architecture and problem-solving design.',
      image: '/images/profile/idea_Discovery.png',
    },
    {
      title: 'Google Solution Challenge 2026',
      organizer: 'PromptWars / Hack2Skill / Google',
      date: '2026',
      detail: 'Participated in the pan-India national developer competition building solutions for real-world challenges.',
      verifyUrl: 'https://promptwars.in/solutionchallenge2026.html',
      image: '/images/badges/badge.png',
    },
  ],
  certifications: [
    {
      name: 'Networking Basics',
      issuer: 'Cisco Networking Academy',
      image: '/images/badges/networking-basics.png',
    },
    {
      name: 'Getting Started with Linux Fundamentals',
      issuer: 'Red Hat Academy',
      image: '/images/badges/red-hat-training-getting-started-with-linux-fundame.1.png',
    },
  ],
};
