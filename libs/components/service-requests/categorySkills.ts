import { Category } from '../../graphql/schema.generated';
import { msg } from '../../i18n';

/* ─── Suggested skills in the edit form ─── */
export const CATEGORY_SKILLS: Record<Category, string[]> = {
  [Category.IT_AND_SOFTWARE]: ['React', 'Python', 'Node.js', 'AWS', 'TypeScript', 'Docker', 'SQL', 'REST API'],
  [Category.BUSINESS_SERVICES]: [msg('Business Analysis'), msg('Financial Modeling'), msg('Strategic Planning'), msg('Budgeting'), msg('Compliance'), msg('Project Management'), msg('Market Research'), msg('Contract Drafting')],
  [Category.MARKETING_AND_SALES]: ['SEO', 'Google Ads', msg('Content Strategy'), msg('Copywriting'), msg('Social Media'), msg('Email Marketing'), 'Google Analytics', msg('Lead Generation')],
  [Category.DESIGN_AND_CREATIVE]: ['Figma', 'Photoshop', 'Illustrator', 'UI/UX Design', msg('Prototyping'), msg('Logo Design'), 'After Effects', msg('Brand Guidelines')],
};
