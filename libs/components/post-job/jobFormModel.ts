import { Category, SubCategory, Urgency } from '../../graphql/schema.generated';
import { msg } from '../../i18n';

/** Icon and suggested skills of each category (names and codes: libs/utils/categories). */
export const CATEGORY_EXTRAS: Record<Category, { icon: string; skills: string[] }> = {
  [Category.IT_AND_SOFTWARE]: { icon: 'code', skills: ['React', 'Python', 'Node.js', 'AWS', 'TypeScript', 'Docker', 'SQL', 'REST API'] },
  [Category.BUSINESS_SERVICES]: { icon: 'business_center', skills: [msg('Business Analysis'), msg('Financial Modeling'), msg('Strategic Planning'), msg('Budgeting'), msg('Compliance'), msg('Project Management'), msg('Market Research'), msg('Contract Drafting')] },
  [Category.MARKETING_AND_SALES]: { icon: 'campaign', skills: ['SEO', 'Google Ads', msg('Content Strategy'), msg('Copywriting'), msg('Social Media'), msg('Email Marketing'), 'Google Analytics', msg('Lead Generation')] },
  [Category.DESIGN_AND_CREATIVE]: { icon: 'palette', skills: ['Figma', 'Photoshop', 'Illustrator', 'UI/UX Design', msg('Prototyping'), msg('Logo Design'), 'After Effects', msg('Brand Guidelines')] },
};

/* ═══════════════════════════════════════════════════════════
   Form state
   ═══════════════════════════════════════════════════════════ */
export interface FormData {
  title: string;
  category: Category | '';
  subcategory: SubCategory | '';
  budgetRange: string;
  deadline: string;
  description: string;
  skills: string[];
  urgency: Urgency;
}

export const INITIAL: FormData = {
  title: '',
  category: '',
  subcategory: '',
  budgetRange: '',
  deadline: '',
  description: '',
  skills: [],
  urgency: Urgency.NORMAL,
};
