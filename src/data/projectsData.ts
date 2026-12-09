import { Project } from '../types/project';

// Featured portfolio projects preserving exact details and copy
// Curated Top 3 flagship lineup:
// 01. Hospital Doctor Duty Roster — LIVE FLAGSHIP
// 02. Dr. Md. Momenul Islam Health Assistant — AI FLAGSHIP
// 03. Multi-AI Autonomous Council — SYSTEMS & SECURITY FLAGSHIP
export const projectsData: Project[] = [
  {
    id: 'proj-hospital-roster',
    title: 'Hospital Doctor Duty Roster',
    category: 'Healthcare scheduling',
    badge: 'Live',
    featured: true,
    featuredLevel: 'flagship',
    role: 'Full-stack developer',
    shortDescription: 'Role-based healthcare scheduling platform with staff dashboards, conflict resolution, and persistent shift data.',
    differentiator: 'Automated shift conflict detection',
    problem: 'Manual duty planning creates avoidable conflicts, unclear availability, and slow schedule updates.',
    solution: 'A role-based scheduling application with staff dashboards, leave workflows, clinic PDF/XLSX exports, replacement doctor suggestions, WhatsApp shift digests, and persistent shift data.',
    features: [
      'Constraint-based scheduling algorithm with fairness scoring and automated tests',
      'White-label clinic PDF/XLSX exports, emergency replacement advisor & WhatsApp digest',
      'PostgreSQL relational data model with role-based staff dashboards and leave workflows'
    ],
    technologies: ['React', 'TypeScript', 'FastAPI', 'PostgreSQL', 'Docker'],
    image: '/assets/images/optimized/roster-login.webp',
    imageAlt: 'Hospital Doctor Duty Roster portal authentication and Bangladesh hospital scheduling overview',
    screenshots: [
      {
        src: '/assets/images/optimized/roster-login.webp',
        alt: 'Hospital Doctor Duty Roster portal authentication and Bangladesh hospital scheduling overview',
        label: 'Portal Login'
      },
      {
        src: '/assets/images/optimized/roster-analytics.webp',
        alt: 'Hospital Doctor Duty Roster command center analytics and duty mix workload distribution',
        label: 'Command Dashboard'
      },
      {
        src: '/assets/images/optimized/roster-dashboard.webp',
        alt: 'Hospital Doctor Duty Roster interactive monthly calendar and shift assignment interface',
        label: 'Monthly Calendar'
      }
    ],
    browserUrl: 'hospital-doctor-duty-roster.vercel.app',
    deploymentStatus: 'live',
    demoUrl: 'https://hospital-doctor-duty-roster.vercel.app/',
    githubUrl: 'https://github.com/EHMahi9/hospital-doctor-duty-roster',
    isReversed: false,
    challenges: [
      'Designing conflict-free shift scheduling algorithms accounting for leave requests, emergency coverage, and fair shift distribution.',
      'Enforcing role-based access control and persistent PostgreSQL database migrations for departmental staff data.',
      'Containerizing full-stack Python/FastAPI backend and React frontend with multi-stage Docker builds.'
    ],
    futurePlans: [
      'Multi-clinic white-label tenant management with per-department templates.',
      'Recurring fairness audit history and Google Calendar / iCal sync.'
    ]
  },
  {
    id: 'proj-dr-momenul',
    title: 'Dr. Md. Momenul Islam Health Assistant',
    category: 'Evidence-Grounded Clinical Info, Surgical Study & Neural Voice Platform',
    badge: 'Live',
    featured: true,
    featuredLevel: 'flagship',
    role: 'Creator & Full-Stack AI Engineer • In memory of Dr. Md. Momenul Islam',
    shortDescription: 'Live two-tier healthcare and surgical education platform built in memory of Dr. Md. Momenul Islam — pairing free bilingual NHS Health Info (Bangla/Banglish/EN) with RBAC Study Mode across 7,962 surgical chunks and a neural tribute voice sidecar.',
    differentiator: 'Dual-corpus extractive RAG + Neural Voice Tribute',
    problem: 'General-purpose AI chatbots hallucinate unsafe clinical advice and fabricate citations, while medical learners lack grounded, source-separated surgical revision linked to trusted textbooks and senior clinicians.',
    solution: 'A production-hardened hybrid system (Vercel React frontend + Dockerized FastAPI, PostgreSQL 16 TLS, Nginx gateway, and OpenVoiceV2/IndicF5 voice sidecar). Open anonymous Health Info answers 14 NHS England topics (119 chunks) in Bangla, Banglish, and English; authenticated Study Mode adds extractive synthesis across 7,962 Ward Note & Bailey & Love chunks with 5-turn atomic quota tracking and rubric grading.',
    features: [
      'Two-tier architecture: always-free anonymous Health Info (119 NHS chunks) + RBAC Study Mode (7,962 surgical chunks)',
      'Bilingual Bangla, Banglish & English semantic retrieval (multilingual-e5-small + bge-reranker-v2-m3) with 999 emergency triage',
      'Atomic PostgreSQL 16 quota ledger, PBKDF2-SHA256 / JWT RBAC + revoked_tokens, quote-bypass-proof safety gates & viva rubric',
      'OpenVoiceV2 + IndicF5 Father Voice Tribute sidecar behind Nginx real-IP rate limits, HSTS, no-store headers, and automated verification tests'
    ],
    technologies: [
      'React',
      'TypeScript',
      'FastAPI',
      'PostgreSQL',
      'Docker',
      'Nginx',
      'multilingual-e5-small',
      'bge-reranker-v2-m3',
      'OpenVoiceV2 / IndicF5'
    ],
    image: '/assets/images/optimized/ai-medical-assistant.webp?v=2',
    imageAlt: 'Dr. Md. Momenul Islam bilingual clinical health intelligence interface screenshot',
    screenshots: [
      {
        src: '/assets/images/optimized/ai-medical-assistant.webp?v=2',
        alt: 'Dr. Md. Momenul Islam Health Info consultation interface showing grounded NHS passages, source cards, and neural voice tribute playback',
        label: 'Health Info & Voice'
      },
      {
        src: '/assets/images/optimized/ai-medical-specs.webp?v=2',
        alt: 'Dr. Md. Momenul Islam Study Mode and architecture specifications modal showing 7,962 surgical chunks and 119 NHS chunks',
        label: 'Study & Specs'
      }
    ],
    browserUrl: 'drmomenul.vercel.app',
    demoVideoUrl: '/assets/media/flagship-demo.mp4',
    deploymentStatus: 'live',
    demoUrl: 'https://drmomenul.vercel.app/',
    githubUrl: 'https://github.com/EHMahi9/Dr.-Md.-Momenul-Islam',
    caseStudyUrl: '/projects/dr-momenul-islam',
    isReversed: true,
    limitations: [
      'Health Info corpus is strictly bounded to 14 verified NHS England topics (119 chunks); unindexed topics abstain cleanly',
      'Unconstrained external medical generation remains intentionally disabled to prevent clinical hallucinations',
      'Self-hosted GPU/CPU inference & PostgreSQL node runs behind an ephemeral Quick Tunnel during live demos (named tunnel pending)',
      'Educational and public health guidance platform only — not an EHR, diagnostic engine, or licensed physician replacement'
    ],
    futureDirections: [
      'Permanent Cloudflare Named Tunnel / custom API domain for zero-rotation uptime across live backend restarts',
      'Expanded verified source governance for localized Bangladesh clinical guidelines (DGHS protocols)',
      'Dedicated GPU inference worker scaling for sub-second concurrent IndicF5 voice streaming',
      'Constrained bilingual synthesis strictly grounded in retrieved NHS & surgical excerpts'
    ],
    challenges: [
      'Coordinating two isolated retrieval corpora (119 NHS chunks vs 7,962 Ward Notes & Bailey & Love chunks) inside bounded thread pools without starving DB connections.',
      'Enforcing atomic race-free SQL compare-and-swap Study credit deductions and safety redirects without charging credits on clinical red-flags or weak retrieval.',
      'Serving multilingual neural retrieval (~3 GB RAM) and voice cloning reliably via self-hosted Docker, PostgreSQL 16 TLS, Nginx real-IP limits, and Cloudflare edge.'
    ],
    futurePlans: [
      'Migrating Quick Tunnel ingress to a permanent custom API hostname with automated TLS renewal.',
      'Adding Bangla DGHS public-health protocol ingestion under SHA-256 manifest governance.',
      'Scaling Study Mode viva rubric feedback with structured domain checklists per surgical module.'
    ]
  },
  {
    id: 'proj-multi-ai-orchestrator',
    demoVideoUrl: null,
    deploymentStatus: 'local',
    title: 'Multi-AI Autonomous Council',
    category: 'AI Orchestration & Verification Cockpit',
    badge: '133 Tests',
    featured: true,
    featuredLevel: 'featured',
    role: 'Architect & Lead Engineer',
    shortDescription:
      'Electron + TypeScript desktop controller coordinating ChatGPT, Gemini, DeepSeek, and Claude in a blind cross-critique Council-MoA with closed-loop test verification.',
    differentiator: 'SHA-256 gated closed-loop verification',
    problem:
      'Single-model AI coding agents hallucinate fixes and execute unverified shell commands without repeatable test proof or cross-model audit.',
    solution:
      'Built an isolated Electron desktop workstation with persistent Chromium session drivers, parallel fan-out + blind cross-critique synthesis, PathGuard boundary checks, and a 15-rule closed-loop review state machine.',
    features: [
      'Council-MoA pipeline: Parallel Fan-Out -> Blind Peer Critique -> Master Synthesis',
      'Cross-framework DOM drivers for ProseMirror, Quill, and React synthetic inputs',
      'Strict command allowlist, canonical realpath PathGuard, and SHA-256 approval gates',
      '133/133 automated unit tests verifying state machine, IPC security, and DOM submission'
    ],
    technologies: ['Electron', 'TypeScript', 'React 19', 'Node.js', 'MCP Bridge', 'Security'],
    image: '/assets/images/optimized/multi-ai-council.webp',
    imageAlt: 'Multi-AI Council modern interface showing 98% 4/4 consensus quorum synthesis, model telemetry, and discussion streams',
    screenshots: [
      {
        src: '/assets/images/optimized/multi-ai-council.webp',
        alt: 'Multi-AI Council modern view showing 98% 4/4 consensus quorum synthesis, model telemetry, and discussion streams',
        label: 'Modern Council'
      },
      {
        src: '/assets/images/optimized/multi-ai-cockpit.webp',
        alt: 'Multi-AI Autonomous Development Controller cockpit showing Mission Control, Consensus turns, and 4-AI Fast-Cast',
        label: 'Developer Cockpit'
      }
    ],
    browserUrl: 'Desktop App',
    demoUrl: null,
    githubUrl: 'https://github.com/EHMahi9/Multi-AI-Orchestrator',
    isReversed: false,
    challenges: [
      'Reliably driving React synthetic inputs, Angular/Quill, and ProseMirror editors without brittle selectors.',
      'Preventing untrusted LLM-proposed shell commands via strict tokenization, allowlists, and canonical path walls.',
      'Engineering bounded 3-iteration self-correction using real test stderr/exit-code evidence and Git diffs.'
    ],
    futurePlans: [
      'Packaged forensic codebase auditing CLI for public SaaS repositories.',
      'Automated GitHub PR review runner generating reproducible verification dossiers.'
    ]
  }
];

// Keep active archive display empty so showcase stays strictly focused on Top 3 projects
export const archivedProjects: Project[] = [];

// Preserved supporting projects (unlisted from active Top 3 showcase)
export const unlistedSupportingProjects: Project[] = [
  {
    id: 'proj-noboghat',
    demoVideoUrl: null,
    deploymentStatus: 'live',
    title: 'NoboGhat',
    category: 'Logistics & Booking',
    badge: 'Live',
    role: 'Full-stack developer',
    shortDescription: 'Decoupled inland waterway logistics platform with live cargo capacity tracking and role-based booking.',
    differentiator: 'Row-locked cargo capacity tracking',
    problem: 'Inland waterway cargo transport suffers from manual booking, hidden pricing, and no real-time capacity tracking for small traders.',
    solution: 'A decoupled architecture featuring a Next.js frontend and Spring Boot / MySQL backend for role-based boat management, route discovery, and capacity-aware cargo booking.',
    features: [
      'Database row locking on bookings to prevent overfilling boats',
      'Role-based access control for Farmers, Boat Owners, and Admins',
      'Bilingual interface (Bangla and English) with simulated payment workflows',
      'Stateless JWT authentication with secure BCrypt password hashing'
    ],
    technologies: ['Next.js', 'React', 'Java', 'Spring Boot', 'MySQL', 'JWT'],
    image: '/assets/images/optimized/noboghat-dashboard.webp',
    imageAlt: 'NoboGhat inland waterway logistics platform dashboard',
    browserUrl: 'noboghatbangladesh.vercel.app',
    demoUrl: 'https://noboghatbangladesh.vercel.app/',
    githubUrl: 'https://github.com/EHMahi9/NoboGhat-Bangladesh',
    isReversed: true
  },
  {
    id: 'proj-studypdf',
    demoVideoUrl: null,
    deploymentStatus: 'local',
    title: 'StudyPDF',
    category: 'Client-Side Document & Exam Engine',
    badge: '53 Tests',
    role: 'Creator & Frontend Systems Engineer',
    shortDescription:
      '100% client-side AI conversation-to-PDF and Active Recall Study Notes engine with KaTeX math, verbatim code blocks, and Bengali script shaping at $0 server cost.',
    differentiator: 'Zero-backend vector PDF & Bengali shaping',
    problem:
      'Generic browser printouts and JS PDF libraries break LaTeX math, split code blocks across pages, and corrupt Bengali conjunct ligatures.',
    solution:
      'Benchmarked @react-pdf/renderer, jsPDF, and HTML/CSS Paged-Media empirically; built a deterministic AST normalizer, editable study-note extractor, DOMPurify sanitizer, and IndexedDB local history.',
    features: [
      'Dual export modes: Verbatim Faithful PDF & Active Recall Study Notes',
      'Client-side KaTeX math rendering and HarfBuzz-shaped Bengali conjunct typography',
      'Zero external AI API calls and zero server persistence (IndexedDB privacy)',
      '53 automated unit and UI integration tests verified with Vitest'
    ],
    technologies: ['React 19', 'TypeScript', 'Vite', 'KaTeX', 'DOMPurify', 'Vitest'],
    image: '/assets/images/optimized/studypdf-workspace.webp',
    imageAlt: 'StudyPDF Academic Workspace showing split Markdown editor, 4 export modes, and live KaTeX A4 preview',
    screenshots: [
      {
        src: '/assets/images/optimized/studypdf-workspace.webp',
        alt: 'StudyPDF Academic Workspace showing split Markdown editor and rendered KaTeX recurrence relation',
        label: 'Academic Workspace'
      },
      {
        src: '/assets/images/optimized/studypdf-bengali.webp',
        alt: 'StudyPDF Bengali script shaping fidelity test rendering CS 402 mixed Bangla and KaTeX preview',
        label: 'Bengali & KaTeX Fidelity'
      }
    ],
    browserUrl: 'studypdf.local',
    demoUrl: null,
    githubUrl: 'https://github.com/EHMahi9/StudyPDF',
    isReversed: false
  },
  {
    id: 'proj-heliostrack',
    demoVideoUrl: null,
    deploymentStatus: 'live',
    title: 'HeliosTrack',
    category: 'Solar monitoring system',
    badge: 'Live',
    role: 'Full-stack developer',
    shortDescription: 'Real-time solar array monitoring dashboard with live WebSocket telemetry and virtual battery analytics.',
    differentiator: 'Live Socket.io telemetry (5s intervals)',
    problem: 'Monitoring distributed solar arrays requires real-time data visualization, reliable cloud storage, and immediate alerting without layout shifts or system crashes.',
    solution: 'An enterprise-grade dashboard featuring live WebSocket streaming, an interactive Chart.js grid, and a virtual battery controller powered by a Node.js backend and Aiven MySQL.',
    features: [
      'Live Socket.io telemetry updates streamed every 5 seconds',
      'JWT authentication with BCrypt password hashing and login rate limiting',
      'Simulated IoT solar sensor telemetry (voltage, current, and battery metrics)',
      'Interactive Chart.js real-time visualization with Aiven Cloud MySQL storage'
    ],
    technologies: ['JavaScript', 'Node.js', 'WebSockets', 'MySQL', 'Chart.js'],
    image: '/assets/images/optimized/heliostrack-dashboard.webp',
    imageAlt: 'HeliosTrack distributed solar fleet monitoring dashboard screenshot',
    browserUrl: 'helios-track-distributed-solar-moni.vercel.app',
    demoUrl: 'https://helios-track-distributed-solar-moni.vercel.app/',
    githubUrl: 'https://github.com/EHMahi9/HeliosTrack---Distributed-Solar-Monitoring-System',
    isReversed: true
  }
];

// Preserved reference (unlisted from active showcase)
export const unlistedPowerPulse: Project = {
    id: 'proj-power-pulse',
    title: 'PowerPulse BD',
    category: 'Energy monitoring',
    badge: 'Live',
    role: 'Backend and dashboard developer',
    shortDescription: 'Modular Node.js and Express dashboard for solar calculations, battery metrics, outage logs, and visual reports.',
    differentiator: 'Outage & solar feed analytics',
    problem: 'Energy data is difficult to interpret without clear status views, metrics, and outage context.',
    solution: 'A modular Node.js and Express dashboard for solar calculations, battery metrics, outage logs, and visual reports.',
    features: [
      'Service-oriented API routes for energy data',
      'Solar output and battery status visualization',
      'Dashboard, feed, admin, and report views'
    ],
    technologies: ['Node.js', 'Express', 'Vanilla JS', 'REST API', 'Chart.js'],
    image: '/assets/images/optimized/powerpulse-status.webp',
    imageAlt: 'PowerPulse BD energy status dashboard screenshot',
    screenshots: [
      {
        src: '/assets/images/optimized/powerpulse-status.webp',
        alt: 'PowerPulse BD live energy status dashboard and regional outage feed screenshot',
        label: 'Energy Status'
      },
      {
        src: '/assets/images/optimized/solar-monitor.webp',
        alt: 'PowerPulse BD solar backup estimator and calculation engine interface screenshot',
        label: 'Solar Estimator'
      }
    ],
    browserUrl: 'power-pulse-bd.vercel.app',
    demoUrl: 'https://power-pulse-bd.vercel.app/#/dashboard',
    githubUrl: 'https://github.com/EHMahi9/Power-Pulse-Bd',
    isReversed: true
};
