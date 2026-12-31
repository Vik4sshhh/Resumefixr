export const SITE = {
  name: 'ResumeFixr',
  tagline: 'Own your next move.',
  positioning: 'Affordable, premium career branding studio',
  domain: 'https://resumefixr.vikashgupta.online',
  whatsappNumber: '919474341380',
  whatsappDisplay: '+91 9474341380',
  whatsappBaseUrl: 'https://wa.me/919474341380',
  instagramUrl: 'https://www.instagram.com/resumefixr/',
  instagramHandle: '@resumefixr',
  instagramFollowers: '88',
  instagramPrevFollowers: '9.4K',
  clientsServed: '247+',
  atsTargetNote: '75+ on the ResumeFixr ATS-readiness assessment',
  email: 'vg608154@gmail.com',
  founderPortfolio: 'https://vikashgupta.online/',
  payment: {
    upiId: 'vikash.gupta.5@superyes',
    upiPayeeName: 'Vikash Gupta',
    upiQrImage: '/images/upi-qr.jpg',
    paypalUrl: 'https://paypal.me/VikashG2',
    paypalQrImage: '/images/paypal-qr.jpg',
  },
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `${SITE.whatsappBaseUrl}?text=${encodeURIComponent(message)}`;
}

export const ANALYTICS_EVENTS = {
  ATS_STARTED: 'ats_checker_started',
  ATS_COMPLETED: 'ats_checker_completed',
  WHATSAPP_CLICKED: 'whatsapp_cta_clicked',
  INSTAGRAM_CLICKED: 'instagram_cta_clicked',
  SERVICE_VIEWED: 'service_viewed',
  PRICING_CLICKED: 'pricing_cta_clicked',
  PORTFOLIO_CLICKED: 'portfolio_showcase_clicked',
} as const;
