import { Code, Briefcase, Megaphone, Palette } from 'lucide-react';
import { ServiceCategory } from '../../types/index';
import { msg } from '../../i18n';

export const CATEGORIES: ServiceCategory[] = [
  {
    id: 'it-software',
    name: 'IT & Software',
    description: msg('Web, data, testing and cloud services for your business.'),
    icon: Code,
    color: 'bg-indigo-50 text-indigo-600',
    count: '1,200+',
    subCategories: [
      { id: 'web-app-development', name: msg('Web & App Development') },
      { id: 'data-ai', name: msg('Data & AI') },
      { id: 'software-testing-qa', name: msg('Software Testing & QA') },
      { id: 'infrastructure-cloud', name: msg('Infrastructure & Cloud') }
    ]
  },
  {
    id: 'business',
    name: msg('Business Services'),
    description: msg('Support, finance, legal, consulting and HR services.'),
    icon: Briefcase,
    color: 'bg-emerald-50 text-emerald-600',
    count: '950+',
    subCategories: [
      { id: 'admin-virtual-support', name: msg('Admin & Virtual Support') },
      { id: 'financial-legal', name: msg('Financial & Legal') },
      { id: 'strategy-consulting', name: msg('Strategy & Consulting') },
      { id: 'hr-operations', name: 'HR & Operations' }
    ]
  },
  {
    id: 'marketing-sales',
    name: msg('Marketing & Sales'),
    description: msg('Grow your reach with data-driven marketing and performance sales.'),
    icon: Megaphone,
    color: 'bg-orange-50 text-orange-600',
    count: '870+',
    subCategories: [
      { id: 'digital-marketing', name: msg('Digital Marketing') },
      { id: 'social-media-management', name: msg('Social Media Management') },
      { id: 'content-copywriting', name: msg('Content & Copywriting') },
      { id: 'sales-lead-gen', name: msg('Sales & Lead Gen') }
    ]
  },
  {
    id: 'design-creative',
    name: msg('Design & Creative'),
    description: msg('Build your identity with world-class visual design and branding.'),
    icon: Palette,
    color: 'bg-pink-50 text-pink-600',
    count: '1,500+',
    subCategories: [
      { id: 'visual-identity-branding', name: msg('Visual Identity & Branding') },
      { id: 'uiux-web-design', name: 'UI/UX & Web Design' },
      { id: 'motion-video', name: msg('Motion & Video') },
      { id: 'illustrative-print', name: msg('Illustrative & Print') }
    ]
  }
];
