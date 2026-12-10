// Public copy only: the repo is public, so no private client names or rates here.

// Where the site is served; canonical links and link cards use it. Change it when a custom domain lands.
export const siteUrl = 'https://mesiora-me.vercel.app'

export const profile = {
  name: 'Itsarachon "Khom" Puansak',
  short: 'Khom',
  title: 'Architect and Lead Web Developer at Outsourcify',
  pitch:
    'For more than ten years I have built the web platforms organizations run on: a university registration ' +
    'system for 10,000+ students and staff, central-bank services, an LNG operations dashboard. Symfony and Nuxt, ' +
    'from the first schema to the production cutover.',
  email: 'itsarachon.khom@gmail.com',
  github: 'https://github.com/mesiora',
  linkedin: 'https://linkedin.com/in/khom-puansak',
  teamPage: 'https://outsourcify.net/team/khom/',
  location: 'Bangkok (UTC+7), overlaps European working hours and US mornings',
  education: 'BSc Computer Science, Chiang Rai Rajabhat University',
  languages: 'Thai, English',
}

// The footer's classified ads (components/ClassifiedAd.vue), one per kind of reader; subject is the email subject.
export const contactAds = [
  {
    title: 'Situations wanted',
    text: 'Architect or lead developer for a remote team. 10+ years building web platforms, now in Symfony and Nuxt; technical lead across six services for a central bank, 2023 – 2025. Bangkok, UTC+7: overlaps European working hours and US mornings.',
    subject: 'Remote role',
  },
  {
    title: 'Role in Thailand',
    text: 'Senior or lead role with a Thai company. Maintains a university platform for 10,000+ students and staff and reviews other developers’ code on it. Thai and English.',
    subject: 'Role in Thailand',
  },
  {
    title: 'Freelance',
    text: 'Your web platform built from the first schema to the production cutover, in Symfony and Nuxt. Stays after launch: six years on one university platform.',
    subject: 'Freelance project',
  },
]

// The 1960s newsreel (components/Newsreel.client.vue): the card that offers it, the words on the film's own cards and
// the buttons around it. The stories in the film come from the projects below (newsreel/reel.ts).
export const newsreel = {
  offer: {
    title: 'Bored?',
    text: 'Watch this site as a 1960s newsreel. One minute, sound on.',
    play: 'Play the newsreel',
    no: 'No thanks',
  },
  film: {
    edition: 'Bangkok edition',
    masthead: 'Newsreel',
    work: 'Selected work',
    side: 'Side projects',
    other: 'In other news',
    reply: 'Reply to',
    end: 'The End',
  },
  stage: 'Newsreel: this site as a one-minute film',
  described: 'A one-minute film with march music: the work on this site as 1960s newsreel title cards and press photos. Skip it to read the page.',
  skip: 'Skip',
  soundOff: 'Mute',
  soundOn: 'Unmute',
  replay: 'Replay',
  back: 'Back to normal',
  footer: 'Newsreel',
}

// Built by `pnpm pdf` from pages/cv.vue. Set to null to hide every CV link.
export const cvPdf: string | null = '/khom-cv.pdf'
// Built by `pnpm pdf` from pages/print.vue. Set to null to hide every portfolio PDF link.
export const portfolioPdf: string | null = '/khom-portfolio.pdf'

// CV-only copy (pages/cv.vue prints it to public/khom-cv.pdf). Same public-facts rule as above.
export const cvCopy = {
  summary:
    'Architect and lead full-stack developer with 10+ years at Outsourcify, a software agency in Bangkok. Designs ' +
    'and builds the core of web platforms end to end: Symfony and API Platform back ends, Nuxt and Vue front ends, ' +
    'authentication, document and signing workflows, and the starters other teams build on. Takes platforms ' +
    'to production with Docker and Nginx. Works daily with AI coding agents (Claude Code, Codex, Gemini) and reviews their work before it ships.',
  job: { title: 'Architect and Lead Web Developer', company: 'Outsourcify, Bangkok', years: '2016 – now' },
  duties: [
    'Led a small team (1–3 developers) and reviewed its work. Now owns two projects, writes the architecture and estimates for new ones, and guides developers across projects.',
    'Plans and reviews AI coding-agent work before it ships.',
  ],
  // Grouped by kind, the way ATS keyword matching and recruiters scan them.
  skills: [
    { label: 'Programming languages', items: 'PHP, TypeScript, JavaScript, Python, SQL, HTML, CSS' },
    { label: 'Back end', items: 'Symfony, API Platform (REST, JWT), Doctrine ORM, FrankenPHP, Flask' },
    { label: 'Front end', items: 'Vue.js (Vue 3), Nuxt.js (Nuxt 2/3/4), Tailwind CSS, PrimeVue, Nuxt UI, shadcn-vue, Pinia, Zod, Chart.js' },
    { label: 'Databases', items: 'MySQL, PostgreSQL' },
    { label: 'Authentication', items: 'JWT, single sign-on (SSO), role-based access, Keycloak' },
    { label: 'Cloud and DevOps', items: 'Docker, AWS (Amplify, ECS Fargate, RDS, S3), DigitalOcean, Vercel, Cloudflare, Nginx, Portainer, GitHub Actions' },
    { label: 'Architecture', items: 'multi-tenant SaaS, microservices, backend-for-frontend (BFF), state machines, production cutovers' },
    { label: 'Documents and integrations', items: 'PDF generation, Excel import and export, XML and XSD validation, Stripe' },
    { label: 'AI tools', items: 'Claude Code, Codex, Gemini, custom agent skills' },
  ],
  earlier:
    '2016 – 2021: a B2B marketplace for French suppliers (Symfony), a tourism website and app for Chiang Rai Province, ' +
    'an e-book and video library, NGO and company WordPress sites, luxury-brand front ends.',
  writing: {
    title: 'The 8 Archetypes of Software Engineers Every Team Needs',
    where: 'outsourcify.net, 2025',
    url: 'https://outsourcify.net/blog/the-8-archetypes-of-software-engineers-every-team-needs-and-how-to-harness-their-superpowers/',
  },
}

// Name and title as a poster (home hero, PDF cover). w = the line's width in em at the display setting,
// measured in the browser, so `.fit` can size each line to fill its column. Re-measure if a line changes.
export const heroLines = [
  { text: 'Khom Puansak', w: 5.76 },
  { text: 'Architect &', w: 4.75 },
  { text: 'Lead web developer', w: 7.95 },
]

export const stats = [
  { value: '10+', label: 'years shipping' },
  { value: '12,874', label: 'commits on client and company work' },
  { value: '917', label: 'pull requests' },
  { value: '26', label: 'projects' },
]

// The kinds of systems, for the moving band under the hero.
export const sectors = [
  'University registration',
  'Central-bank services',
  'LNG terminal dashboards',
  'Travel SaaS',
  'Jewelry ERP',
  'Aviation e-learning',
  'Energy-compliance registry',
  'Swiss hydrology',
]

export type Project = {
  id: string
  name: string
  years: string
  role: string
  line: string
  built: string[]
  team?: true // the built list is the work of the team he led: its heading says "What we built"
  stack: string[]
  numbers: string[]
  cv: string[] // CV bullets: what was built, with the numbers
  // Case-study page at /work/<id>; projects without one stay a row on the home page.
  study?: {
    job: string
    notes: { title: string; text: string }[]
    systemNote?: string
    system: { label: string; parts: string[] }[]
    plate?: string // alt text of the retro illustration at /plates/<id>.webp; no client names, the picture is generic
  }
  link?: string
}

export const projects: Project[] = [
  {
    id: 'mfu-registration',
    name: 'Mae Fah Luang University registration platform',
    years: '2020 – now',
    role: 'Primary developer for six years',
    line: 'The system 10,000+ students and staff use to register, see grades and run the semester.',
    built: [
      'Portal login and the registration front and back ends',
      'Schedules, grades, messaging, permissions and an admin CMS',
      'Single sign-on to other university systems, trial grade calculation, room availability',
      'Day-to-day running for 1,000+ daily users, 10,000+ during registration',
    ],
    stack: ['Nuxt', 'Vue', 'Python (Flask)', 'PHP'],
    numbers: ['1,000+ daily users (10,000+ during registration)', '4,208 commits', '80–97% of each repo’s commits'],
    cv: [
      'Built and runs the platform students and staff use to register, see grades and run the semester: 1,000+ users a day, 10,000+ during registration.',
      'Maintains the portal login and the registration front and back ends, with 80–97% of the commits in each repo; 7+ other university apps are reached through the same login. Has reviewed other developers’ code on it since 2026.',
    ],
    study: {
      job:
        'Mae Fah Luang University runs its semester on this platform: students register for courses, see their schedules and grades and message staff, and staff run the admin and the content. I have been its primary developer since 2020, with 80–97% of the commits in each repo.',
      notes: [
        { title: 'One login in front of everything', text: 'Students and staff sign in once at the portal, then reach registration, the statistics system and 7+ other university apps. Every change to the login has to keep working for all of them.' },
        { title: 'Changing it without breaking it', text: 'In 2026 I designed how the university’s OAuth sign-in can be added while the apps already behind the portal keep their JWT login. The design now waits on a proof of concept and on the university.' },
        { title: 'Six years on one platform', text: 'I have run it through every registration period since 2020, and in 2026 I also review other developers’ code on it.' },
      ],
      systemNote: 'My team maintains the portal login, registration and the statistics system. The other apps only share the login.',
      system: [
        { label: 'People', parts: ['Students', 'Staff'] },
        { label: 'Sign-in', parts: ['Portal login'] },
        { label: 'We maintain', parts: ['Registration front end', 'Registration back end', 'Statistics system'] },
        { label: 'Same login', parts: ['7+ other university apps'] },
      ],
      plate: 'Registration day in a big university hall, seen from a balcony: students queue with paper forms at long tables stacked with index cards.',
    },
    link: 'https://outsourcify.net/portfolio/e-registrar-extranet-university-students',
  },
  {
    id: 'energy-registry',
    name: 'California energy-compliance registry',
    years: '2026',
    role: 'Main implementer, API and front end',
    line: 'Building-energy certificates for California, checked against the state schemas.',
    built: [
      'Certificate forms with field inheritance and compliance calculations',
      'Digital signing and verification flows, delegated signing',
      'XML output validated against the state schemas; energy-model import',
      'On AWS for acceptance testing: Nuxt on Amplify, API on ECS Fargate',
    ],
    stack: ['Symfony 8', 'API Platform 4', 'FrankenPHP', 'Nuxt 4 (BFF)', 'AWS'],
    numbers: ['1,604 commits', '504 pull requests', '147 issues opened'],
    cv: [
      'Built the API and front end of a California building-energy registry: certificate forms with compliance calculations, digital and delegated signing.',
      'XML output validated against the state schemas; on AWS (Amplify, ECS Fargate) for acceptance testing.',
      'Built a reusable AI-agent skill that checks each form across field mapping, XSD, XML template and Vue inputs.',
    ],
    study: {
      job:
        'In California, building-energy certificates are checked against the state’s XML schemas. Since January 2026 I have been the main implementer of this registry’s API and front end, working through regulator feedback rounds against fixed release dates.',
      notes: [
        { title: 'The token never reaches the browser', text: 'The Nuxt 4 front end calls the Symfony API through a backend-for-frontend layer, so the session and the API token stay on the server. Front end and BFF share the same Zod schemas.' },
        { title: 'Schemas before signatures', text: 'Certificate forms inherit fields and run compliance calculations, then produce XML checked against the state’s XSD before signing, including signing delegated to raters and installers.' },
        { title: 'First AWS deployment', text: 'AWS was new to me in June 2026. I deployed the Nuxt SSR front end on Amplify and the API on ECS Fargate with RDS, fixing the database connection and JWT config on the way. Now in acceptance testing.' },
        { title: 'Form audits as an agent skill', text: 'Each form has to agree across the field mapping, the XSD, the XML template and the Vue inputs. I turned that audit into a reusable AI-agent skill that checks one form at a time.' },
      ],
      system: [
        { label: 'People', parts: ['Raters', 'Installers'] },
        { label: 'Front end', parts: ['Nuxt 4 and Nuxt UI on AWS Amplify', 'Backend-for-frontend (sessions on the server)'] },
        { label: 'API', parts: ['Symfony 8, API Platform 4, FrankenPHP on ECS Fargate'] },
        { label: 'Data and output', parts: ['MySQL 8 on RDS', 'Files on S3', 'XML checked against the state XSD', 'PDF print packages'] },
      ],
      plate: 'High-voltage transmission towers march across a flat plain under a cloudy sky; three men walk along the line.',
    },
  },
  {
    id: 'plani-travel',
    name: 'Plani Travel',
    years: '2022 – 2024',
    role: 'Main developer, API and front end',
    line: 'A SaaS platform for tailor-made travel agencies to build, price and sell trips.',
    built: [
      'The back office and the business API, two of the product’s three apps',
      'Agency multi-tenancy with roles, feature flags, plans and branding',
      'Day-by-day itinerary builder priced from a live catalog',
      'Two-ledger accounting and Stripe subscriptions',
    ],
    stack: ['Symfony', 'API Platform', 'Nuxt 3', 'MySQL', 'Stripe'],
    numbers: ['2,619 commits (the largest share)', 'Back office in 4 languages'],
    cv: [
      'Built the back office and the business API of a multi-tenant SaaS for tailor-made travel agencies, with roles, feature flags, plans and branding per agency.',
      'Built the day-by-day itinerary builder priced from a live catalog, two-ledger accounting and Stripe subscriptions; back office in English, French, Korean and Thai. Largest contributor: 2,619 commits.',
    ],
    study: {
      job:
        'Plani is a SaaS platform for tailor-made travel agencies: answer inquiries, build day-by-day trips, price them from a live catalog and sell them. It was built multi-tenant, and one agency client used it. From 2022 to 2024 I was the main developer of its API and front end, and its largest contributor (2,619 commits).',
      notes: [
        { title: 'Built for many agencies', text: 'Each agency gets its own roles, feature flags, plan and branding on shared infrastructure, and its travelers get a white-label itinerary app.' },
        { title: 'State machines for every trip', text: 'Inquiries, plans, itineraries, bookings and payments each move through explicit states, so a proposal becomes a booked trip and then a travel diary.' },
        { title: 'Money and languages', text: 'Accounting runs on two ledgers and agency plans are billed through Stripe. The back office is in English, French, Korean and Thai.' },
      ],
      systemNote: 'The back office and the business API are my work. Colleagues built most of the itinerary app.',
      system: [
        { label: 'People', parts: ['Agency staff', 'Travelers', 'Suppliers'] },
        { label: 'Apps', parts: ['Back office (Nuxt 3)', 'White-label itinerary app', 'Supplier confirmation links'] },
        { label: 'API', parts: ['Business API (Symfony, API Platform, JWT)'] },
        { label: 'Services', parts: ['MySQL', 'Stripe', 'Inquiry-email scanning (IMAP)', 'PDF documents'] },
      ],
      plate: 'A travel agency office of the past: travelers with suitcases wait at a long counter under a large wall map.',
    },
    link: 'https://outsourcify.net/portfolio/plani-travel-dmc-management-saas',
  },
  {
    id: 'central-bank',
    name: 'Central-bank export and capital-flow systems',
    years: '2023 – 2025',
    role: 'Technical lead across six services',
    team: true,
    line: 'Export monitoring and capital-flow management for a national central bank.',
    built: [
      'Microservice API with gateways for commercial banks, businesses and the central bank',
      'Exporter onboarding, customs-declaration tracking, policy dashboards',
      'Teller audits with Excel batch upload and anomaly flags',
    ],
    stack: ['Symfony microservices', 'API Platform', 'Nuxt 3', 'PrimeVue'],
    numbers: ['1,374 commits', '15 commercial banks connected'],
    cv: [
      'Technical lead across six services for a national central bank (four Symfony microservices, two Nuxt front ends): export monitoring and capital-flow management, with gateways for 15 commercial banks. In production in 9+ phases.',
      'Exporter onboarding, customs-declaration tracking, policy dashboards, and teller audits with Excel batch upload and anomaly flags.',
    ],
    study: {
      job:
        'A national central bank needs to see whether export earnings come home, and to manage capital flows. From 2023 to 2025 I was the technical lead across the six services behind its systems, from the core API to the gateways the banks connect through.',
      notes: [
        { title: 'A gateway for each side', text: 'Commercial banks, businesses and the central bank each reach the core API through their own gateway. Fifteen commercial banks are connected.' },
        { title: 'From onboarding to audit', text: 'Exporters onboard with registry checks, customs declarations are tracked, and bank tellers audit in Excel batches.' },
        { title: 'Live in phases', text: 'The systems went into production in 9+ phases, with policy dashboards for the central bank.' },
      ],
      system: [
        { label: 'People', parts: ['Exporters', 'Bank tellers', 'Central-bank staff'] },
        { label: 'Front ends', parts: ['Portals and dashboards (Nuxt 3, PrimeVue, amCharts)'] },
        { label: 'Gateways', parts: ['Commercial banks', 'Businesses', 'Central bank'] },
        { label: 'Core', parts: ['Core API (Symfony microservices, API Platform)'] },
      ],
      plate: 'A massive round vault door stands open in a bank basement; two men in hats walk into the vault and a third follows.',
    },
  },
  {
    id: 'ptt-lng',
    name: 'PTT LNG operations dashboard',
    years: '2025',
    role: 'Sole front-end developer',
    line: 'The admin panel and executive dashboards for an LNG terminal operator.',
    built: [
      'Charts and statistics dashboards for executives',
      'Auth, data tables and forms across the whole admin panel',
      'Moved the project from plain Vue to Nuxt 4 after the kickoff meeting',
    ],
    stack: ['Nuxt 4', 'TypeScript', 'shadcn-vue', 'Tailwind CSS 4', 'Pinia', 'Zod'],
    numbers: ['753 commits in five months'],
    cv: [
      'Admin and executive dashboards for an LNG terminal operator, built in five months (753 commits).',
      'Moved the project from plain Vue to Nuxt 4 after the kickoff meeting.',
    ],
    study: {
      job:
        'PTT LNG operates an LNG terminal, and its executives needed an admin panel built around charts and statistics. In 2025 I built all the application code of that front end in five months.',
      notes: [
        { title: 'From plain Vue to Nuxt 4', text: 'The project started on a plain Vue setup. After the kickoff meeting I replaced it with Nuxt 4 and built every screen on that.' },
        { title: 'Dashboards for executives', text: 'Most of the work is charts and statistics dashboards (Chart.js), with TanStack data tables and forms validated by VeeValidate and Zod.' },
        { title: 'Sessions and headers', text: 'Sessions run through nuxt-auth-utils, and nuxt-security sets the security headers.' },
      ],
      system: [
        { label: 'People', parts: ['Executives', 'Admin users'] },
        { label: 'Front end', parts: ['Nuxt 4, Vue 3, TypeScript', 'shadcn-vue, Tailwind CSS 4', 'Pinia'] },
        { label: 'Inside', parts: ['Chart.js dashboards', 'TanStack tables', 'VeeValidate and Zod forms', 'nuxt-auth-utils sessions'] },
      ],
      plate: 'Spherical gas tanks and pipe racks at a coastal terminal, a tanker moored beyond at sunset; workers in hard hats walk the pier.',
    },
  },
  {
    id: 'maneekan-erp',
    name: 'Maneekan Siam jewelry ERP',
    years: '2024',
    role: 'Core developer, founding team',
    line: 'Production and pricing ERP for a jewelry manufacturer.',
    built: [
      'Recipes and pricing that follow live metal rates',
      'Production vouchers from casting to quality control, stock cards',
      'Handed the rest to junior developers once the core was in place',
    ],
    stack: ['Symfony', 'API Platform', 'Nuxt 3'],
    numbers: ['611 commits', '8,714 products in the catalog'],
    cv: [
      'Jewelry manufacturer’s ERP: recipes priced from live metal rates, production vouchers from casting to quality control, 8,714 products; then handed it to junior developers.',
    ],
  },
  {
    id: 'club-66',
    name: 'Club 66 aviation e-learning',
    years: '2025 – 2026',
    role: 'Core developer, founding team',
    line: 'Exam training and membership for aircraft-maintenance engineers in the UK.',
    built: [
      'Symfony 7 API replacing a legacy PHP back end',
      'Admin for 17 licence modules and 20,000+ questions',
      'Stripe plans, two-factor login, single-device lock',
    ],
    stack: ['Symfony 7.2', 'API Platform 4.1', 'Nuxt 3'],
    numbers: ['391 commits'],
    cv: [
      'UK aviation e-learning platform: Symfony 7 API replacing a legacy PHP back end, admin for 20,000+ exam questions, Stripe plans and two-factor login.',
    ],
  },
  {
    id: 'starters',
    name: 'Company Nuxt starters',
    years: '2022 – 2026',
    role: 'Author and maintainer',
    line: 'The base other teams at Outsourcify start their front ends from.',
    built: [
      'Nuxt 3 starter used as the base of 7 client front ends',
      'Nuxt 4 admin template with session auth and role-based access',
      'HTML-to-PDF microservice (sole author)',
    ],
    stack: ['Nuxt 3/4', 'Tailwind CSS', 'PrimeVue', 'Nuxt UI', 'Python (WeasyPrint)'],
    numbers: ['7 client front ends built on it'],
    cv: [
      'A Nuxt 3 starter that 7 client front ends are built on, a Nuxt 4 admin template with role-based access, and an HTML-to-PDF microservice.',
    ],
  },
  {
    id: 'augur',
    name: 'AUGUR river-discharge app',
    years: '2026',
    role: 'Infrastructure and DevOps',
    line: 'Moved a Swiss hydrology app to new infrastructure, with a rollback route for the cutover.',
    built: [
      'Rebuilt an isolated staging environment and handed it over',
      'Audited production against staging before planning the move',
      'Production cutover with a rollback route',
    ],
    stack: ['Docker', 'Portainer', 'Nginx', 'PostgreSQL', 'Keycloak'],
    numbers: [],
    cv: [
      'Moved a Swiss hydrology app to new infrastructure: rebuilt an isolated staging environment, audited production, and ran the production cutover with a rollback route.',
    ],
    link: 'https://github.com/obellprat/augur-hakesch',
  },
]

export const sideProjects = [
  {
    name: 'Warfarin dose calculator',
    onCv: true, // the CV keeps side projects with real users or AI work; the site shows all
    years: '2025 – 2026',
    line: 'Used by the staff of a hospital clinic to work out starting warfarin doses from INR.',
    stack: ['Nuxt 3', 'NuxtHub', 'Drizzle', 'Cloudflare'],
    link: 'https://war3cal.org/', // the public calculator; the clinic side stays private
    plate: {
      id: 'war3cal',
      alt: 'A hospital clinic of the past: a desk with a weekly pill box, loose tablets, a hand-cranked calculator and a stack of record cards; a nurse reads a card while four patients wait on a bench by tall windows.',
    },
  },
  {
    name: 'Scenedraft',
    onCv: true,
    years: '2026',
    line: 'Turns rendered video scenes into a finished CapCut project: timeline, captions from the audio, music bed.',
    stack: ['Python', 'FFmpeg', 'Whisper'],
    link: 'https://rachon.gumroad.com/l/scenedraft',
    plate: {
      id: 'scenedraft',
      alt: 'A film editing room of the past: a man, seen from behind, splices film at an editing table under a lamp; strips of film hang from a rack and film cans fill the shelves.',
    },
  },
  {
    name: 'AI content studio',
    onCv: true,
    years: '2026',
    line: 'One engine for several YouTube and TikTok channels: script, visuals, assembly, review.',
    stack: ['Python', 'Claude Code', 'Google Flow', 'HyperFrames'],
    plate: {
      id: 'ai-content-studio',
      alt: 'A television control room of the past: three operators at a console of monitors and knobs look through a window at a studio where two camera operators film two presenters at a desk.',
    },
  },
  {
    name: 'Forwwward Solutions',
    years: '2025 – 2026',
    line: 'My own small web agency brand, now paused. Site rebuilt from Nuxt to Astro.',
    stack: ['Nuxt 4', 'Astro', 'Tailwind CSS'],
    plate: {
      id: 'forwwward',
      alt: 'A small design studio after hours: a drafting table under a lamp, geometric posters pinned on a cork wall, a typewriter on the desk and a coat left on the chair.',
    },
  },
]

export const timeline = [
  { year: '2016', text: 'B2B marketplace for a French supplier network (Symfony)' },
  { year: '2018', text: 'Explore Chiang Rai tourism website and app; Outsourcify’s own site' },
  { year: '2019', text: 'Ounifi e-book and video library ecosystem' },
  { year: '2020', text: 'Start of the Mae Fah Luang University registration platform' },
  { year: '2021', text: 'E-sport organization platform; recruitment SaaS' },
  { year: '2022', text: 'Plani Travel: main developer for two years' },
  { year: '2023', text: 'Central-bank systems as technical lead; company Nuxt starter' },
  { year: '2024', text: 'Jewelry ERP; international metadata editor' },
  { year: '2025', text: 'PTT LNG dashboards; aviation e-learning; warfarin calculator' },
  { year: '2026', text: 'California energy registry; AUGUR production move; AI agents every day' },
]

export const skills = [
  { name: 'Symfony and API Platform', level: 3 },
  { name: 'Vue and Nuxt', level: 3 },
  { name: 'MySQL and Doctrine', level: 3 },
  { name: 'TypeScript', level: 2 },
  { name: 'Python and Flask', level: 2 },
  { name: 'Architecture: multi-tenant SaaS, BFF, microservices', level: 2 },
  { name: 'Production: deploys, incidents, cutovers', level: 2 },
  { name: 'AI coding agents (Claude Code, Codex, Gemini)', level: 3 },
  { name: 'AWS', level: 1 },
  { name: 'Cloudflare', level: 1 },
  { name: 'DigitalOcean', level: 1 },
  { name: 'Vercel', level: 1 },
]

export const skillGroups = [
  { label: 'Skills I use every day', level: 3 },
  { label: 'Skills I use often', level: 2 },
  { label: 'Working knowledge', level: 1 },
].map((g) => ({ ...g, items: skills.filter((s) => s.level === g.level).map((s) => s.name) }))
