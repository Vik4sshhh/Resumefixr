export interface TestimonialItem {
  id: string;
  clientName: string;
  roleOrContext: string;
  serviceUsed: string;
  quote: string;
}

export const CLIENT_COMPANIES = [
  { name: 'Shell', note: 'Energy & Tech' },
  { name: 'TCS', note: 'IT & Consulting' },
  { name: 'ITC', note: 'Enterprise & FMCG' },
  { name: 'Univ. of Houston', note: 'US Grad Talent' },
  { name: 'KLSR Infratech', note: 'Infrastructure' },
  { name: 'Grand Gaming', note: 'Game Art & Media' },
  { name: 'QBS Learning', note: 'EdTech' },
  { name: '247+ Clients', note: 'And still growing' },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 't-1',
    clientName: 'Benerjee Duggineni',
    roleOrContext: 'Project Engineer • University of Houston',
    serviceUsed: 'Professional Resume',
    quote:
      'I needed my civil engineering and construction management experience framed cleanly for US applications and internships while studying at University of Houston. ResumeFixr turned my scattered project notes into crisp, metric-driven bullets and a clean ATS layout that actually reads like an engineer wrote it. Super responsive on WhatsApp and worth every rupee 🙌',
  },
  {
    id: 't-2',
    clientName: 'Biraj Sinha',
    roleOrContext: 'Software Developer',
    serviceUsed: 'Personal Portfolio Website',
    quote:
      'So happy with my portfolio website! They took my projects and turned them into a fast, modern site that looks great on mobile too. Way better than sending just a plain PDF link to recruiters 🚀',
  },
  {
    id: 't-3',
    clientName: 'Parth Verma',
    roleOrContext: 'Product & Analytics',
    serviceUsed: 'Resume + Portfolio Bundle',
    quote:
      'Took the ₹2,000 combo and honestly it was the best career investment I made this year. My resume ATS score went up and having a live portfolio website with hosting already included made sharing my work effortless 💯',
  },
  {
    id: 't-4',
    clientName: 'Aman Thakur',
    roleOrContext: 'Software & Operations Professional',
    serviceUsed: 'Professional Resume',
    quote:
      'Clean layout, zero fluff, and my resume score jumped right away. Got way more recruiter callbacks after switching from my old template 🔥',
  },
  {
    id: 't-5',
    clientName: 'Sakshi Gupta',
    roleOrContext: 'Graduate & Early Career',
    serviceUsed: 'Fresher Resume',
    quote:
      'As a fresher I had no idea how to present college projects without sounding repetitive. ResumeFixr structured everything neatly on one page, fixed the wording, and made it look super professional ✨',
  },
  {
    id: 't-6',
    clientName: 'Sravani Karre',
    roleOrContext: 'Working Professional',
    serviceUsed: 'Resume Rewrite',
    quote:
      'Quick turnaround and really clean formatting. Loved how easy the whole process was 👏',
  },
];
