
import { msg } from './i18n';

/** Labels and backend codes of categories. Forms show the label and send the code; never build one from the other. */
export const CATEGORIES = [
  { code: 'IT_AND_SOFTWARE', label: msg('IT & Software'), subs: [
    ['WEB_APP_DEVELOPMENT', msg('Web & App Development')], ['DATA_AND_AI', msg('Data & AI')],
    ['SOFTWARE_TESTING_AND_QA', msg('Software Testing & QA')], ['INFRASTRUCTURE_AND_CLOUD', msg('Infrastructure & Cloud')]] },
  { code: 'BUSINESS_SERVICES', label: msg('Business Services'), subs: [
    ['ADMIN_AND_VIRTUAL_SUPPORT', msg('Admin & Virtual Support')], ['FINANCIAL_AND_LEGAL', msg('Financial & Legal')],
    ['STRATEGY_AND_CONSULTING', msg('Strategy & Consulting')], ['HR_AND_OPERATIONS', msg('HR & Operations')]] },
  { code: 'MARKETING_AND_SALES', label: msg('Marketing & Sales'), subs: [
    ['DIGITAL_MARKETING', msg('Digital Marketing')], ['SOCIAL_MEDIA_MANAGEMENT', msg('Social Media Management')],
    ['CONTENT_AND_COPYWRITING', msg('Content & Copywriting')], ['SALES_AND_LEAD_GEN', msg('Sales & Lead Generation')]] },
  { code: 'DESIGN_AND_CREATIVE', label: msg('Design & Creative'), subs: [
    ['VISUAL_IDENTITY_AND_BRANDING', msg('Visual Identity & Branding')], ['UI_UX_AND_WEB_DESIGN', msg('UI/UX & Web Design')],
    ['MOTION_AND_VIDEO', msg('Motion & Video')], ['ILLUSTRATION_AND_PRINT', msg('Illustration & Print')]] },
];

const allSubs = CATEGORIES.flatMap((c) => c.subs);
export const categoryLabel = (code?: string) => CATEGORIES.find((c) => c.code === code)?.label ?? (code ? code.replace(/_/g, ' ') : '');
export const categoryCode = (label: string) => CATEGORIES.find((c) => c.label === label)?.code;
export const subCategoryLabel = (code?: string) => allSubs.find((s) => s[0] === code)?.[1] ?? '';
export const subCategoryCode = (label: string) => allSubs.find((s) => s[1] === label)?.[0];
