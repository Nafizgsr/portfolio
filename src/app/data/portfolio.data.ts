import {
  Capability,
  Highlight,
  DeployStage,
  Job,
  LogLine,
  MetaItem,
  Profile,
  Project,
  SectionLink,
  StackGroup,
  StackNode,
  TerminalStep,
} from '../models/portfolio.model';

export const PROFILE: Profile = {
  name: 'Nafiz Ahmed',
  role: 'Full-stack developer',
  location: 'Dhaka, BD',
  area: 'Mohammadpur, Dhaka',
  timezone: 'GMT+6',
  email: 'nafizahmed698@gmail.com',
  github: 'https://github.com/Nafizgsr',
  linkedin: 'https://www.linkedin.com/in/nafiz-ahmed-13b3b122b/',
  photo: '/images/nafiz_img.jpg',
  aboutPhoto: '/images/nafiz-about.jpg',
  cv: '/files/nafiz_cv.pdf',
};

export const SECTIONS: SectionLink[] = [
  { id: 'top', label: 'Intro', inNav: false },
  { id: 'about', label: 'About', inNav: true },
  { id: 'experience', label: 'Experience', inNav: true },
  { id: 'work', label: 'Work', inNav: true },
  { id: 'capabilities', label: 'Capabilities', inNav: false },
  { id: 'stack', label: 'Stack', inNav: true },
  { id: 'deploy', label: 'Hire', inNav: false },
  { id: 'contact', label: 'Contact', inNav: true },
];

export const HERO_META: MetaItem[] = [
  { label: 'Based', value: 'Dhaka, BD' },
  { label: 'Experience', value: '4 years' },
  { label: 'Status', value: 'Open to roles' },
];

export const HIGHLIGHTS: Highlight[] = [
  { value: 4, suffix: '', label: 'Years building software' },
  { value: 2, suffix: '', label: 'Companies' },
  { value: 5, suffix: '', label: 'Products shipped' },
  { value: 16, suffix: '+', label: 'Tools I work with' },
];

export const MARQUEE_ROWS = [
  ['Angular', '.NET Core', 'SQL Server', 'React', 'TypeScript', 'C#'],
  ['SignalR', 'Node.js', 'EF Core', 'Hangfire', 'PrimeNG', 'Android'],
];

export const STATEMENT =
  'I enjoy working on a feature from start to finish: the database table, the API, the background job and the screen people use.';

export const ABOUT_STORY = [
  'I started as a frontend developer at Prime Computers, building hospital management and CRM screens in Angular. At Mass Data my title was still frontend, but I ended up building StorePilot on my own, backend included.',
  "Now I work across the whole stack, mostly .NET Core, Angular and SQL Server. In the evenings I'm studying for a BSc in Computer Science at Bangladesh University.",
];

export const TERMINAL: TerminalStep[] = [
  { type: 'cmd', text: 'whoami' },
  { type: 'out', text: 'Nafiz Ahmed, full-stack developer' },
  { type: 'cmd', text: 'cat profile.json' },
  {
    type: 'kv',
    rows: [
      { label: 'location', value: 'Mohammadpur, Dhaka' },
      { label: 'local time', value: '__TIME__' },
      { label: 'experience', value: '4 years' },
      { label: 'last role', value: 'Mass Data Ltd' },
      { label: 'studying', value: 'BSc CSE, Bangladesh Univ.' },
      { label: 'status', value: 'open to full-time roles' },
    ],
  },
  { type: 'cmd', text: 'ls ./stack' },
  { type: 'out', text: 'angular  dotnet  sql-server  ef-core  signalr  react  node  android' },
  { type: 'cmd', text: 'echo $FAVOURITE_PART' },
  { type: 'out', text: 'building a feature from start to finish' },
];

export const JOBS: Job[] = [
  {
    period: 'Sep 2025 – Oct 2026',
    year: '2025',
    place: 'Mass Data Ltd',
    role: 'Frontend developer, full-stack in practice',
    summary: 'Built StorePilot on my own and worked across Spacetell and CCS.',
    points: [
      'StorePilot (multi-tenant SaaS, built solo)',
      'Spacetell (SMS and voice services)',
      'CCS (call center platform)',
    ],
  },
  {
    period: 'Jan 2023 – Aug 2025',
    year: '2023',
    place: 'Prime Computers & Data Tech',
    role: 'Frontend developer',
    summary: 'Angular screens for hospital management and CRM software.',
    points: ['Hospital management system', 'CRM modules & reports'],
  },
  {
    period: '2025 – 2028',
    year: '2025',
    place: 'Bangladesh University',
    role: 'BSc, Computer Science',
    summary: 'Evening program, alongside full-time work.',
    points: ['Batch 71, Department of CSE'],
  },
  {
    period: '2019 – 2023',
    year: '2019',
    place: 'AITVET',
    role: 'Diploma, Computer Technology',
    summary: 'Where I first learned to code.',
    points: [],
  },
  {
    period: 'Now',
    year: '2026',
    place: 'Bus ticket system',
    role: 'Side project',
    summary:
      "A bus ticketing system I'm building on the side: search, seat selection, booking and an admin panel.",
    points: ['Angular + .NET Core Web API'],
    current: true,
  },
];

export const PROJECTS: Project[] = [
  {
    name: 'StorePilot',
    short: 'Multi-tenant store & order SaaS',
    year: '2025',
    kind: 'SaaS · Mass Data',
    description:
      'A multi-tenant platform for store and order management. I built it myself, from the database to the Angular frontend.',
    role: 'Full-stack, solo',
    when: '2025 – 2026',
    where: 'Mass Data Ltd',
    highlights: [
      'Orders, products, stock ledger and purchase orders with a full receive flow',
      'Merchant billing with bKash and atomic balance deduction',
      'Pathao, Steadfast and Packnexa courier integrations, including bulk transfer between couriers',
      'Facebook Messenger inbox with webhooks and live SignalR updates',
      'Role-based menus and order-status permissions',
      'QuestPDF reports, dashboards and a fully responsive frontend',
    ],
    stack: ['.NET Core', 'EF Core', 'SQL Server', 'Angular', 'PrimeNG', 'SignalR', 'QuestPDF'],
    featured: {
      label: 'Mass Data · 2025–26',
      title: 'Multi-tenant SaaS',
      summary:
        'A store and order management platform. I built it on my own: the database, the .NET Core API and the Angular frontend.',
      points: [
        'Orders, stock ledger and purchase orders',
        'Merchant billing with bKash',
        'Pathao, Steadfast & Packnexa couriers',
        'Live Facebook Messenger inbox',
      ],
      facts: [
        { value: 'Solo', label: 'built end to end' },
        { value: '3', label: 'courier APIs' },
        { value: 'Live', label: 'SignalR inbox' },
      ],
      image: '/images/storepilot.png',
      mock: 0,
    },
  },
  {
    name: 'Spacetell',
    short: 'SMS and voice / TTS platform',
    year: '2025',
    kind: 'Telecom · Mass Data',
    description:
      'An SMS and voice / TTS calling platform. I worked on the background services that send campaigns and the billing behind them.',
    role: 'Backend / full-stack',
    when: '2025 – 2026',
    where: 'Mass Data Ltd',
    highlights: [
      'TPS-throttled SMS sender service',
      "Fixed race conditions so balances can't double-deduct",
      'TTS and blast-call job pipelines',
      'Fixed stuck and repeated jobs',
      'SSE streaming endpoints, multi-database setup',
    ],
    stack: ['.NET Core', 'BackgroundService', 'Hangfire', 'EF Core', 'SQL Server'],
    featured: {
      label: 'Mass Data · 2025–26',
      title: 'SMS + voice platform',
      summary:
        'An SMS and voice calling platform. I worked on the services that send the campaigns and on the billing behind them.',
      points: [
        'Throttled SMS sender service',
        'TTS and blast-call pipelines',
        'Race-free balance deduction',
        'Fixed stuck and repeated jobs',
      ],
      facts: [
        { value: '0', label: 'double charges' },
        { value: 'TPS', label: 'throttled sending' },
        { value: '24/7', label: 'background jobs' },
      ],
      image: '/images/spacetell.png',
      mock: 1,
    },
  },
  {
    name: 'CCS',
    short: 'Call center platform',
    year: '2025',
    kind: 'Call center · Mass Data',
    description:
      'A platform where clients buy IP numbers and run their calling and messaging on top.',
    role: 'Full-stack',
    when: '2025 – 2026',
    where: 'Mass Data Ltd',
    highlights: [
      'IP number purchase and recharge',
      'Call recording, auto call and blast call',
      'SMS service and client management',
      'Background services for scheduled work',
    ],
    stack: ['.NET Core', 'Angular', 'SQL Server'],
    featured: {
      label: 'Mass Data · 2025–26',
      title: 'Call center platform',
      summary:
        'A platform where clients buy IP numbers and run their calling and messaging on top.',
      points: [
        'IP number purchase and recharge',
        'Call recording, auto & blast calls',
        'SMS and client management',
        'Scheduled background services',
      ],
      facts: [
        { value: 'IP', label: 'numbers & recharge' },
        { value: 'Rec', label: 'every call' },
        { value: 'Blast', label: 'auto calling' },
      ],
      image: '/images/ccs.png',
      mock: 2,
    },
  },
  {
    name: 'Hospital management',
    short: 'Angular frontend',
    year: '2023',
    kind: 'Healthcare · Prime Computers',
    description: 'The Angular frontend of a hospital management system.',
    role: 'Frontend developer',
    when: '2023 – 2025',
    where: 'Prime Computers & Data Tech',
    highlights: [
      'Forms and tables for hospital workflows',
      "Screens wired to the team's backend APIs",
    ],
    stack: ['Angular', 'TypeScript', 'Bootstrap'],
  },
  {
    name: 'CRM',
    short: 'Leads, clients and reports',
    year: '2024',
    kind: 'Business · Prime Computers',
    description: 'CRM software for leads, clients and reporting.',
    role: 'Frontend developer',
    when: '2023 – 2025',
    where: 'Prime Computers & Data Tech',
    highlights: ['Lead and client modules', 'Reporting screens'],
    stack: ['Angular', 'TypeScript'],
  },
  {
    name: 'Bus ticket system',
    short: 'Side project, in progress',
    year: '2026',
    kind: 'Side project · in progress',
    description:
      "A full bus ticketing platform I'm building in public, so anyone can see how I structure a real project.",
    role: 'Full-stack, solo',
    when: '2026 –',
    where: 'Personal',
    highlights: [
      'Route search and seat selection',
      'Booking flow and admin panel',
      'Angular on a .NET Core Web API',
    ],
    stack: ['Angular', 'PrimeNG', '.NET Core Web API', 'SQL Server'],
  },
];

export const CAPABILITIES: Capability[] = [
  {
    code: '001',
    title: 'Web apps',
    text: 'Complete web apps: dashboards, admin panels, multi-tenant SaaS and the settings pages around them.',
    offset: 0,
  },
  {
    code: '002',
    title: 'APIs and backends',
    text: 'REST APIs in .NET Core or Node.js with clean data access, JWT auth, role-based permissions and consistent pagination.',
    offset: 26,
  },
  {
    code: '003',
    title: 'Databases',
    text: 'SQL Server schemas, EF Core migrations and atomic updates, so balances and stock stay correct when two requests come in at once.',
    offset: 10,
  },
  {
    code: '004',
    title: 'Background jobs',
    text: 'Background services and scheduled jobs that throttle, retry and keep working after a restart. SMS campaigns, voice calls, reports and cleanups.',
    offset: 38,
  },
  {
    code: '005',
    title: 'Realtime',
    text: 'SignalR updates from a webhook to the open screen, so new orders and messages show up without a refresh.',
    offset: 4,
  },
  {
    code: '006',
    title: 'Integrations',
    text: 'Payment, courier and messaging APIs: bKash, Pathao, Steadfast, Packnexa and the Facebook Graph API.',
    offset: 30,
  },
  {
    code: '007',
    title: 'Frontend',
    text: 'Angular and React frontends built from a design. Responsive, accessible and animated where it makes sense.',
    offset: 14,
  },
  {
    code: '008',
    title: 'Android',
    text: 'Native Android apps in Java.',
    offset: 42,
  },
];

export const TEXT_WALL = [
  'API',
  'SCHEMA',
  'JOB',
  'SCREEN',
  'DEPLOY',
  'QUERY',
  'MIGRATION',
  'WEBHOOK',
  'SIGNALR',
  'ANGULAR',
  '.NET CORE',
  'SQL SERVER',
  'REPOSITORY',
  'UNIT OF WORK',
  'JWT',
  'PAGINATION',
  'HANGFIRE',
  'REACT',
  'NODE.JS',
  'ANDROID',
  'BACKGROUND SERVICE',
  'INDEX',
  'TRANSACTION',
  'ENDPOINT',
  'COMPONENT',
  'SIGNAL',
  'SERVICE',
  'CACHE',
  'RETRY',
  'THROTTLE',
];

export const STACK_GROUPS: StackGroup[] = [
  { id: 'fe', label: 'Frontend', color: '#7CF0B2', angle: -2.4 },
  { id: 'be', label: 'Backend', color: '#8FB3FF', angle: -0.6 },
  { id: 'da', label: 'Data', color: '#F2C46D', angle: 0.5 },
  { id: 'mo', label: 'Mobile', color: '#F08FB8', angle: 2.7 },
  { id: 'rt', label: 'Realtime & jobs', color: '#C7A6FF', angle: 1.6 },
];

export const STACK_NODES: StackNode[] = [
  { label: 'Angular', group: 'fe', size: 1 },
  { label: 'TypeScript', group: 'fe', size: 0.8 },
  { label: 'PrimeNG', group: 'fe', size: 0.6 },
  { label: 'React', group: 'fe', size: 0.7 },
  { label: 'Tailwind', group: 'fe', size: 0.55 },
  { label: 'Bootstrap', group: 'fe', size: 0.5 },
  { label: '.NET Core', group: 'be', size: 1 },
  { label: 'C#', group: 'be', size: 0.8 },
  { label: 'Node.js', group: 'be', size: 0.65 },
  { label: 'JWT auth', group: 'be', size: 0.55 },
  { label: 'REST APIs', group: 'be', size: 0.7 },
  { label: 'SQL Server', group: 'da', size: 0.95 },
  { label: 'EF Core', group: 'da', size: 0.75 },
  { label: 'SignalR', group: 'rt', size: 0.7 },
  { label: 'Hangfire', group: 'rt', size: 0.6 },
  { label: 'Android', group: 'mo', size: 0.7 },
  { label: 'Java', group: 'mo', size: 0.55 },
];

export const STACK_EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [3, 1],
  [0, 10],
  [3, 10],
  [4, 0],
  [5, 3],
  [6, 7],
  [6, 10],
  [6, 9],
  [6, 12],
  [12, 11],
  [8, 10],
  [8, 11],
  [6, 13],
  [13, 0],
  [6, 14],
  [14, 11],
  [15, 16],
  [15, 10],
  [2, 4],
  [7, 12],
];

export const DEPLOY_COMMAND = 'deploy nafiz --to your-team';

export const DEPLOY_STAGES: DeployStage[] = [
  { name: 'Build', verb: 'compiling' },
  { name: 'Test', verb: 'checking' },
  { name: 'Review', verb: 'reading' },
  { name: 'Deploy', verb: 'shipping' },
];

export const DEPLOY_LOG: LogLine[] = [
  { at: 0.02, text: 'resolving profile: nafiz ahmed' },
  { at: 0.06, text: '✓ location: mohammadpur, dhaka (gmt+6)' },
  { at: 0.1, text: 'loading experience…' },
  { at: 0.14, text: '✓ prime computers & data tech, 2023–2025' },
  { at: 0.18, text: '✓ mass data ltd, 2025–2026' },
  { at: 0.23, text: '✓ aitvet diploma, computer technology' },
  { at: 0.27, text: '✓ bsc cse, bangladesh university (in progress)' },
  { at: 0.32, text: 'resolving stack…' },
  { at: 0.36, text: '✓ angular, typescript, primeng' },
  { at: 0.4, text: '✓ .net core, c#, ef core, sql server' },
  { at: 0.44, text: '✓ signalr, hangfire, jwt' },
  { at: 0.48, text: '✓ react, node.js, android (java)' },
  { at: 0.53, text: 'running checks on projects…' },
  { at: 0.57, text: '✓ storepilot: multi-tenant saas, built solo' },
  { at: 0.61, text: '✓ spacetell: sms + tts services' },
  { at: 0.65, text: '✓ ccs: call center platform' },
  { at: 0.69, text: '✓ hospital management + crm frontends' },
  { at: 0.73, text: '✓ balances: atomic · jobs: restart-safe' },
  { at: 0.78, text: 'packaging…' },
  { at: 0.83, text: '✓ status: open to full-time roles' },
  { at: 0.88, text: 'deploying to your-team…' },
  { at: 0.94, text: '✓ ready' },
];

export const HERO_CODE_LINES: string[] = [
  "const orders = await firstValueFrom(this.api.get<Order[]>('/orders'));",
  "public async Task<IActionResult> Ship(int id, ShipDto dto)",
  "{",
  "    var order = await _uow.Orders.GetAsync(id);",
  "    return Ok(order);",
  "}",
  "export default function Cart({ items }) {",
  "  const total = items.reduce((s, i) => s + i.price, 0);",
  "  return <Summary total={total} />;",
  "}",
  "SELECT o.Id, o.Total FROM Orders o",
  "WHERE o.StoreId = @storeId;",
  "app.get('/api/health', (req, res) => res.json({ ok: true }));",
  "router.post('/login', auth.signIn);",
  "this.hub.on('orderUpdated', id => this.reload(id));",
  "@Override",
  "protected void onCreate(Bundle savedInstanceState) {",
  "    super.onCreate(savedInstanceState);",
  "    setContentView(R.layout.activity_main);",
  "}",
  "UPDATE Balances SET Amount -= @cost",
  "WHERE Id = @id AND Amount >= @cost;",
  "@for (o of orders(); track o.id) {",
  "  <app-order-row [order]=\"o\" />",
  "}",
  "BackgroundJob.Enqueue(() => _sync.RunAsync(storeId));",
  "const [open, setOpen] = useState(false);",
  "<div className=\"grid gap-4 md:grid-cols-3\">",
  "modelBuilder.Entity<Order>().HasQueryFilter(o => o.StoreId == _tenant.Id);",
  "git commit -m \"feat: courier bulk transfer\"",
  "docker compose up -d",
  "var token = _jwt.Create(user, roles);",
];

export const OFFER_FIELDS: { label: string; value: string }[] = [
  { label: 'Candidate', value: 'Nafiz Ahmed' },
  { label: 'Position', value: 'Full-stack developer' },
  { label: 'Location', value: 'Dhaka, Bangladesh · remote-friendly' },
  { label: 'Builds', value: 'Web apps, APIs, databases, mobile' },
  { label: 'Experience', value: '4 years · 2 companies' },
  { label: 'Start date', value: 'Immediately' },
];
