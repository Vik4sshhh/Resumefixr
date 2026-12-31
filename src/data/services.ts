export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  category: 'resume' | 'portfolio' | 'bundle';
  price: number;
  priceFormatted: string;
  badge?: string;
  shortDesc: string;
  idealFor: string;
  turnaround: string;
  features: string[];
  whatsappMessage: string;
  featured?: boolean;
}

export interface AnnualPlan {
  id: string;
  name: string;
  price: number;
  priceFormatted: string;
  period: string;
  description: string;
  features: string[];
  whatsappMessage: string;
  popular?: boolean;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'fresher-resume',
    slug: '/services/resume-writing#fresher',
    name: 'Fresher Resume',
    category: 'resume',
    price: 400,
    priceFormatted: '₹400',
    badge: 'Students & Graduates',
    shortDesc: 'ATS-friendly, clean layout built to highlight projects, internships, and academic strengths.',
    idealFor: 'Final-year students, recent graduates, and 0–1 year experience candidates.',
    turnaround: '2–3 business days',
    features: [
      'Clean single-column ATS-readable structure',
      'Project & internship impact rewriting',
      'Targeted skills & keyword alignment',
      'Editable DOCX + print-ready PDF delivery',
      'Built targeting 75+ on ResumeFixr ATS assessment',
    ],
    whatsappMessage: 'Hi ResumeFixr, I am interested in the Fresher Resume service (₹400). Can we get started?',
  },
  {
    id: 'professional-resume',
    slug: '/services/resume-writing#professional',
    name: 'Professional Resume',
    category: 'resume',
    price: 600,
    priceFormatted: '₹600',
    badge: 'Most Popular',
    featured: true,
    shortDesc: 'Metric-driven career storytelling engineered for mid-level roles and technical/business switches.',
    idealFor: 'Working professionals with 1–6 years of experience.',
    turnaround: '2–3 business days',
    features: [
      'Achievement-oriented bullet point transformation',
      'Role-specific keyword & competency optimization',
      'Clean hierarchy for both ATS parsers & recruiters',
      'Editable DOCX + ATS-safe PDF delivery',
      'Built targeting 75+ on ResumeFixr ATS assessment',
    ],
    whatsappMessage: 'Hi ResumeFixr, I would like to book the Professional Resume service (₹600).',
  },
  {
    id: 'senior-resume',
    slug: '/services/resume-writing#senior',
    name: 'Senior Professional Resume',
    category: 'resume',
    price: 800,
    priceFormatted: '₹800',
    badge: 'Leadership & 6+ Yrs',
    shortDesc: 'Executive-grade positioning highlighting leadership scope, revenue/cost impact, and strategy.',
    idealFor: 'Team leads, managers, senior engineers, and 6+ years experience professionals.',
    turnaround: '3–4 business days',
    features: [
      'Executive summary & leadership positioning',
      'Cross-functional impact & KPI framing',
      'Multi-page ATS-compliant structure (1–2 pages)',
      'Editable DOCX + ATS-safe PDF delivery',
      'Built targeting 75+ on ResumeFixr ATS assessment',
    ],
    whatsappMessage: 'Hi ResumeFixr, I am interested in the Senior Professional Resume service (₹800).',
  },
  {
    id: 'portfolio-website',
    slug: '/services/portfolio-website#standalone',
    name: 'Personal Portfolio Website',
    category: 'portfolio',
    price: 1599,
    priceFormatted: '₹1,599',
    badge: 'Hosting Included',
    shortDesc: 'Fast, responsive, custom-coded personal portfolio website with hosting included.',
    idealFor: 'Developers, designers, analysts, students, and freelancers wanting a live web presence.',
    turnaround: '4–6 business days',
    features: [
      'Mobile-first, futuristic responsive design',
      'Project showcase, skills & resume download section',
      'SEO-ready metadata & fast hosting included',
      'Contact & social links integration',
      'Optional Portfolio Care (₹399/yr) for 20 minor updates/year',
    ],
    whatsappMessage: 'Hi ResumeFixr, I want to build a Personal Portfolio Website (₹1,599). Please share the next steps.',
  },
  {
    id: 'resume-portfolio-bundle',
    slug: '/pricing#bundle',
    name: 'Resume + Portfolio Website Package',
    category: 'bundle',
    price: 2000,
    priceFormatted: '₹2,000',
    badge: 'Best Value • Hosting Included',
    featured: true,
    shortDesc: 'Complete career branding: a professionally rewritten ATS-ready resume paired with your live hosted portfolio site.',
    idealFor: 'Ambitious candidates upgrading both their application document and online presence.',
    turnaround: '5–7 business days',
    features: [
      'Complete ATS-ready resume rewrite (any experience level)',
      'Custom responsive Personal Portfolio Website (hosting included)',
      'Consistent personal branding across resume & web',
      'Built targeting 75+ on ResumeFixr ATS assessment',
      'Direct WhatsApp consultation & 1-round revision',
    ],
    whatsappMessage: 'Hi ResumeFixr, I am interested in the Resume + Portfolio Website Package (₹2,000).',
  },
];

export const ANNUAL_PLANS: AnnualPlan[] = [
  {
    id: 'portfolio-care',
    name: 'Portfolio Care',
    price: 399,
    priceFormatted: '₹399',
    period: '/year',
    popular: true,
    description: 'Annual website hosting, SSL, technical maintenance, and 20 minor content updates per year. Custom domains, major redesigns, and new pages charged separately.',
    features: [
      'Website hosting and SSL',
      '20 minor content updates per year',
      'Technical maintenance',
      'Contact and social link updates',
      'Project, skill and resume updates',
      'Custom domains, major redesigns and new pages charged separately',
    ],
    whatsappMessage: 'Hi ResumeFixr, I would like to opt for the Portfolio Care plan (₹399/year).',
  },
];

export const SERVICE_DISCLAIMER =
  'For professionally written resumes, we target 75+ on the ResumeFixr ATS-readiness assessment. We do not guarantee job placement, interviews, or scores from third-party employer ATS platforms. Custom domains and major structural redesigns are billed separately. LinkedIn optimization is not offered at launch.';
