const github = 'https://github.com/ezManish/'

export const projects = [
  {
    id: 'trafficcontrol',
    name: 'TrafficControl',
    category: 'backend',
    discipline: 'Rate limiting',
    alt: 'A laptop displaying the TrafficControl dashboard with both permits in use and a 429 response',
    credit: 'October 2026 · Co-author, group project',
    summary: 'TrafficControl checks how often a client calls an API and how many requests are still running. If both permits are busy, a rejected request leaves the client’s remaining quota intact.',
    design: 'A Spring MVC interceptor reads an annotation or YAML policy and resolves the client by IP, user, API key or expression. A single local lock or Redis Lua script checks up to eight rate rules and one concurrency lease together. The Java core supports five algorithms and adapts limits under load with AIMD.',
    result: 'Four rules in one Redis call handled 9,138 decisions per second with a median latency of 105.3 µs and a 95th percentile of 137.8 µs. Single-rule runs reached 9,110–12,371 per second. Local JMH runs measured 3.98–4.04 million per second on a Ryzen 5 5600H.',
    notes: 'The Apache 2.0 release includes a Spring Boot starter, local and Redis stores, Micrometer metrics and a versioned admin API with rollback. The 0.1.0 BOM aligns the Maven modules.',
    stack: [
      ['Java 21', 'java.svg'], ['Spring Boot 3.5', 'springboot.svg'],
      ['Redis 7', 'redis.svg'], ['Lua', 'lua.svg'], ['Lettuce', 'lettuce.png'],
      ['Caffeine', 'caffeine.png'], ['Micrometer', 'micrometer.svg'], ['JMH', 'jmh.ico'],
    ],
    links: [
      ['GitHub', github + 'spring-boot-rate-limiting-framework'],
      ['Documentation', 'https://ezmanish.github.io/spring-boot-rate-limiting-framework/'],
      ['Maven Central', 'https://central.sonatype.com/artifact/io.github.ezmanish/trafficcontrol-bom']
    ],
    device: 'laptop',
    color: '#bf4b34',
    screens: [
      ['Rate policy', null],
      ['Downloads', 'trafficcontrol-downloads.svg'],
      ['Countries', 'trafficcontrol-countries.svg'],
      ['Companies', 'trafficcontrol-companies.svg']
    ]
  },
  {
    id: 'traject',
    name: 'TRAJECT',
    category: 'backend',
    discipline: 'Trend forecasting',
    alt: 'Arcs connecting clusters of lights across a blue globe',
    credit: 'September 2026 · Smart India Hackathon · NTRO challenge 26152',
    summary: 'TRAJECT tracks how a story spreads across social platforms. It separates a shared topic from the different viewpoints within it, then forecasts which stories could grow over the next 6 and 24 hours.',
    design: 'Collectors for Telegram, Discord, Threads and JSONL replay convert posts to one 27-field schema. Four quality checks and deduplication precede Parquet storage. MiniLM embeddings and HDBSCAN group posts, RoBERTa helps distinguish viewpoints, and Jaccard similarity connects stories over time.',
    result: 'More than 10,444 records from 70 Telegram sources across nine domains produced 331 trends and 712 narratives. Six walk-forward cutoffs yielded 0.7171 ROC-AUC and 0.80 precision at 10.',
    notes: 'Eleven FastAPI routers serve a filtered public portal and a restricted analyst console. Analysts can explore the globe, follow a story in React Flow and receive live alerts. The project includes 424 Python tests and 46 frontend tests.',
    stack: [
      ['Python', 'python.svg'], ['FastAPI', 'fastapi.svg'], ['Pydantic v2', 'pydantic.svg'],
      ['Apache Parquet', 'apacheparquet.svg'], ['SQLite', 'sqlite.svg'],
      ['MiniLM', 'microsoft.svg'], ['HDBSCAN', 'python.svg'], ['RoBERTa', 'meta.svg'],
      ['Supabase', 'supabase.svg'], ['WebSockets', 'websocket.svg'],
      ['aiogram', 'aiogram.svg'], ['Three.js', 'threedotjs.svg'],
      ['React Flow', 'react-flow.svg'],
    ],
    links: [['GitHub', github + 'Traject']],
    device: 'desktop traject-monitor',
    color: '#45658c',
    screens: [
      ['Overview', 'traject-screen.png'],
      ['Globe', 'traject-globe-screen.png'],
      ['Emerging Trends', 'traject-forecast-screen.png'],
      ['Trends', 'traject-trends-screen.png'],
      ['Alerts', 'traject-alerts-screen.png']
    ]
  },
  {
    id: 'memoize',
    name: 'Memoize',
    category: 'tools',
    discipline: 'Telegram bot',
    alt: 'A folded paper airplane on a stack of blue review cards',
    credit: 'July 2026 · Co-author · Caching, AI routing and infrastructure',
    summary: 'Memoize brings LeetCode practice into Telegram. A learner can ask for a concept, a strategy or pseudocode one step at a time. The bot schedules the next review based on how difficult the problem felt.',
    design: 'Problem lookups check a local TTL cache, then Upstash Redis, before querying PostgreSQL or LeetCode. Redis also remembers missing problems. Hint requests start with Groq and fall back to NVIDIA Build and OpenRouter.',
    result: 'Frequently requested metadata took about 0.001 ms to retrieve from the local cache. SuperMemo SM-2 adjusts the review interval for each problem, and a scheduled job recovers missed reviews.',
    notes: 'The Docker deployment runs a local Telegram Bot API server alongside aiogram and FastAPI. Daily challenges, head-to-head matches and leaderboards give learners more ways to practice.',
    stack: [
      ['Python', 'python.svg'], ['aiogram 3', 'aiogram.svg'], ['FastAPI', 'fastapi.svg'],
      ['cachetools', 'python.svg'], ['Upstash Redis', 'upstash.svg'],
      ['PostgreSQL', 'postgresql.svg'], ['Docker', 'docker.svg'], ['Groq', 'groq.svg'],
      ['NVIDIA Build', 'nvidia.svg'], ['OpenRouter', 'openrouter.svg'],
      ['SuperMemo SM-2', 'supermemo.png'],
    ],
    links: [
      ['Open Telegram bot', 'https://t.me/MemoizeLC_bot?start']
    ],
    device: 'laptop',
    color: '#6b9fc7',
    screens: [
      ['Chat', 'memoize-screen.png'],
      ['Profile', 'memoize-profile-screen.jpeg'],
      ['Features', 'memoize-coaching-screen.png']
    ]
  },
  {
    id: 'pdf-to-images-cli',
    name: 'pdf-to-images-cli',
    category: 'tools',
    discipline: 'Python package',
    alt: 'A stack of prints showing a horse in successive stages of a gallop',
    credit: 'August 2026 · Author · PyPI package',
    summary: 'Convert a PDF into individual images from a terminal, a Python script or an HTTP request. Choose specific pages, stitch them vertically or render them in grayscale.',
    design: 'A pool of worker processes splits the pages between CPU cores. PyMuPDF renders each page and Pillow handles image processing. The package supports over ten formats including PNG, JPEG, WebP, TIFF, BMP and GIF.',
    result: 'A 113-page PDF at 200 DPI took 24.84 seconds with one worker, 13.04 with two, 7.06 with four and 4.59 with eight. That took throughput from 4.55 to 24.64 pages per second, a 5.42× speedup.',
    notes: 'The Docker service returns a ZIP from /convert or Base64 images from /convert/json. It includes a health endpoint, Swagger documentation and a pytest workflow on GitHub Actions. The package uses the MIT license.',
    stack: [
      ['Python', 'python.svg'], ['PyMuPDF', 'pymupdf.ico'], ['Pillow', 'pillow.png'],
      ['FastAPI', 'fastapi.svg'], ['Uvicorn', 'uvicorn.webp'], ['Docker', 'docker.svg'],
      ['OpenAPI', 'openapi.svg'], ['pytest', 'pytest.svg'],
      ['GitHub Actions', 'github-actions.svg'],
    ],
    links: [
      ['PyPI', 'https://pypi.org/project/pdf-to-images-cli/'],
      ['GitHub', github + 'pdf-to-images-cli'],
      ['CI workflow', github + 'pdf-to-images-cli/actions/workflows/ci.yml']
    ],
    device: 'laptop',
    color: '#cf9c42',
    screens: [
      ['Terminal', 'pdf-terminal.svg'],
      ['Benchmarks', 'pdf-benchmark.svg'],
      ['API', 'pdf-api.svg'],
      ['Response', 'pdf-response.svg']
    ]
  },
  {
    id: 'curatix-vault',
    name: 'CuratiX Vault',
    category: 'apps',
    discipline: 'Team workspace',
    alt: 'CuratiX Vault showing three hackathon boards on a desktop monitor against a green backdrop',
    credit: 'April 2026 · Creator · Full-stack architecture',
    summary: 'A workspace for hackathon teams. Each project has a board for members, files and encrypted credentials. Teams can reuse member profiles across competitions and export registration details as a CSV.',
    design: 'Spring Security verifies a Firebase ID token on each protected request. The board then checks whether an owner, editor or viewer can perform the requested action. Flyway tracks changes to the MySQL schema.',
    result: 'Three roles govern 11 permissions per board, covering board settings, invitations and access to the vault. UUID invitations bring in new members, and AES-GCM protects stored assets.',
    notes: 'The hosted deployment has been retired. The source code and original interface captures remain available.',
    stack: [
      ['React', 'react.svg'], ['Vite', 'vitejs.svg'], ['Tailwind CSS', 'tailwindcss.svg'],
      ['Zustand', 'zustand.ico'], ['TanStack Query', 'tanstack.svg'],
      ['Spring Boot', 'springboot.svg'], ['Spring Security', 'springsecurity.svg'],
      ['Firebase', 'firebase.svg'], ['Hibernate', 'hibernate.svg'], ['JPA', 'jpa.ico'],
      ['MySQL 8', 'mysql.svg'], ['Flyway', 'flyway.svg'], ['Cloudinary', 'cloudinary.svg'],
    ],
    links: [['GitHub', github + 'CuratiX_Vault']],
    device: 'desktop',
    color: '#547869',
    screens: [
      ['Board', 'curatix-board.svg'],
      ['Home', 'curatix-home.svg'],
      ['Sign in', 'curatix-login.svg']
    ]
  },
  {
    id: 'aegis',
    name: 'Aegis',
    category: 'apps',
    discipline: 'Android safety',
    alt: 'A calculator with a shield on an orange key',
    credit: 'December 2025 · Group project · Safety features and mobile integration',
    summary: 'Aegis is an Android safety app concealed inside a working calculator. A private PIN, a voice trigger or a motion signal starts a countdown that the user can cancel before an alert goes out.',
    design: 'The voice service checks three-second audio segments in English, Hindi or Hinglish using Whisper. An accelerometer handles motion triggers. If the countdown expires, Kotlin sends a GPS link to emergency contacts through the phone’s SIM.',
    result: 'The Android SMS path can send a location without mobile data when cellular SMS service is available. The app also records 30 seconds of audio and video for a follow-up evidence link.',
    notes: 'Cloudinary stores uploaded recordings. The backend syncs the event history and supports a Twilio fallback. A cooldown follows each alert.',
    stack: [
      ['React Native', 'react.svg'], ['Expo', 'expo.svg'], ['Kotlin', 'kotlin.svg'],
      ['Android SmsManager', 'android.svg'], ['Groq', 'groq.svg'],
      ['Whisper large-v3', 'openai.svg'], ['GPS', 'gps.svg'],
      ['Cloudinary', 'cloudinary.svg'], ['Twilio', 'twilio.svg'],
    ],
    links: [
      ['GitHub', github + 'Aegis'],
      ['APK releases', github + 'Aegis/releases/latest'],
      ['Architecture', github + 'Aegis/blob/main/Brain.md']
    ],
    device: 'phone',
    color: '#a18165',
    screens: [
      ['Monitoring', 'aegis-monitoring.svg'],
      ['Calculator', 'aegis-calculator.svg'],
      ['Contacts', 'aegis-contacts.svg']
    ]
  }
].map(project => ({
  ...project,
  src: new URL(`../../assets/work/${project.id}.jpg`, import.meta.url).href
}))

// TrafficControl opens with its documented Java policy before the analytics views.
const policy = `<pre class="policy"><code><span>// OrderController.java</span>
@GetMapping(<b>"/search"</b>)
@RateLimit(
    key = RateLimitKey.API_KEY,
    apiKeyHeader = <b>"X-API-Key"</b>,
    rules = {
        @Limit(id = <b>"burst"</b>, requests = 5,
            window = <b>"1s"</b>, algorithm = Algorithm.GCRA),
        @Limit(id = <b>"sustained"</b>, requests = 100,
            window = <b>"1m"</b>,
            algorithm = Algorithm.SLIDING_WINDOW_COUNTER)
    }
)</code></pre>`

export function renderDetails(container, item) {
  const { screens } = item
  const technologies = item.stack.map(([label, file]) => {
    const icon = new URL(`../../assets/tech/${file}`, import.meta.url).href
    const tone = file === 'websocket.svg' || file === 'caffeine.png' ? ' class="light-mark"' : ''
    return `<li><img${tone} loading="lazy" src="${icon}" alt="">${label}</li>`
  }).join('')
  container.innerHTML = `
    <p class="project-credit">${item.credit}</p>
    <p class="project-summary">${item.summary}</p>
    <div class="project-links">${item.links.map(([label, href]) => `
      <a href="${href}" target="_blank" rel="noopener noreferrer">${label} <svg aria-hidden="true"><use href="#arrow"/></svg></a>
    `).join('')}</div>
    <div class="project-stage" style="--surface: ${item.color}">
      <div class="device ${item.device}">
        ${screens[0][1] === null ? policy : ''}
        <a target="_blank" rel="noopener noreferrer"></a>
      </div>
    </div>
    <div class="screen-picker" role="group" aria-label="Interface captures">
      ${screens.map(([label]) => `<button type="button">${label}</button>`).join('')}
    </div>
    <dl class="project-notes">
      <div><dt>How it works</dt><dd>${item.design}</dd></div>
      <div><dt>Results</dt><dd>${item.result}</dd></div>
      <div><dt>Implementation</dt><dd>${item.notes}</dd></div>
      <div><dt>Technologies</dt><dd><ul class="project-stack">${technologies}</ul></dd></div>
    </dl>`

  const display = container.querySelector('.device a')
  const example = container.querySelector('.policy')
  const buttons = container.querySelectorAll('.screen-picker button')
  let selected, request = 0
  async function select(index) {
    if (selected === index) return
    const id = ++request
    selected = index
    const [label, file] = screens[index]
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index))
    display.removeAttribute('aria-busy')
    if (file === null) {
      display.hidden = true
      example.hidden = false
      return
    }
    const url = new URL(`../../assets/work/${file}`, import.meta.url).href
    display.setAttribute('aria-busy', 'true')
    const image = new Image()
    image.alt = `${item.name} — ${label}, open full-size capture`
    image.src = url
    const decoded = image.decode
      ? await image.decode().then(() => true, () => false)
      : await new Promise(resolve => {
          image.onload = () => resolve(true)
          image.onerror = () => resolve(false)
        })
    if (!display.isConnected || id !== request) return
    display.removeAttribute('aria-busy')
    if (example) example.hidden = true
    display.hidden = false
    display.href = url
    if (decoded) display.replaceChildren(image)
    else {
      display.textContent = `Open ${label} capture ↗`
      selected = undefined
    }
  }
  buttons.forEach((button, index) => { button.onclick = () => select(index) })
  select(0)
}
