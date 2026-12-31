export interface PortfolioProject {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  liveUrl?: string;
  desktopImage?: string;
  mobileImage?: string;
  tags: string[];
  isLiveClient: boolean;
  previewTheme?: {
    accent: string;
    bg: string;
    headline: string;
    role: string;
    metrics: string[];
    stack: string[];
  };
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: 'vikash-gupta',
    title: 'Vikash Gupta — Personal Portfolio',
    subtitle: 'Live Production Website • Founder Showcase',
    description:
      'A futuristic, high-contrast personal portfolio engineered for speed, responsive clarity, and direct recruiter conversion—featuring interactive project cards, clean typography, and instant contact pathways.',
    liveUrl: 'https://vikashgupta.online/',
    desktopImage: '/images/portfolio-vikash-desktop.png',
    mobileImage: '/images/portfolio-vikash-mobile.png',
    tags: ['Futuristic UI', 'Responsive', 'High Performance', 'SEO Ready'],
    isLiveClient: true,
  },
  {
    id: 'showcase-swe',
    title: 'Aarav Mehta — Full-Stack & Cloud Portfolio',
    subtitle: 'Developer Showcase • Engineering & Systems',
    description:
      'Dark obsidian developer portfolio built to highlight distributed system case studies, live GitHub metrics, API architecture diagrams, and an instant ATS-synced resume download.',
    tags: ['Developer UI', 'Case Studies', 'Dark Mode', 'Fast Static'],
    isLiveClient: false,
    previewTheme: {
      accent: '#38BDF8',
      bg: 'from-slate-900 via-slate-950 to-blue-950',
      headline: 'Building resilient cloud systems at scale.',
      role: 'Senior Backend & Cloud Engineer',
      metrics: ['99.98% Uptime', '42% Lower Latency', '12+ Microservices'],
      stack: ['Go', 'TypeScript', 'Kubernetes', 'AWS'],
    },
  },
  {
    id: 'showcase-analyst',
    title: 'Riya Sharma — Data & Product Analytics Portfolio',
    subtitle: 'Analytics Showcase • BI & Strategy',
    description:
      'Clean, high-trust analytics portfolio crafted for data analysts and product specialists—featuring interactive KPI cards, SQL/Python case breakdowns, and recruiter-first contact CTAs.',
    tags: ['Data Analytics', 'KPI Cards', 'Mobile First', 'SEO Ready'],
    isLiveClient: false,
    previewTheme: {
      accent: '#34D399',
      bg: 'from-zinc-900 via-slate-900 to-emerald-950',
      headline: 'Turning raw product telemetry into growth decisions.',
      role: 'Product & Data Analyst',
      metrics: ['18% Retention Lift', '1.2M Rows/Day', '14 BI Dashboards'],
      stack: ['SQL', 'Python', 'Power BI', 'dbt'],
    },
  },
];
