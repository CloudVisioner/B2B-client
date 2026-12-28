import { msg } from '../i18n';
import { Category, SubCategory } from '../graphql/schema.generated';

/**
 * Categories as options: `value` is the API code, `label` is the English text for tr().
 * Forms keep and send `value`, and only show tr(label). Never send a label.
 */
export const CATEGORIES: { value: Category; label: string; subs: { value: SubCategory; label: string }[] }[] = [
  { value: Category.IT_AND_SOFTWARE, label: msg('IT & Software'), subs: [
    { value: SubCategory.WEB_APP_DEVELOPMENT, label: msg('Web & App Development') },
    { value: SubCategory.DATA_AND_AI, label: msg('Data & AI') },
    { value: SubCategory.SOFTWARE_TESTING_AND_QA, label: msg('Software Testing & QA') },
    { value: SubCategory.INFRASTRUCTURE_AND_CLOUD, label: msg('Infrastructure & Cloud') }] },
  { value: Category.BUSINESS_SERVICES, label: msg('Business Services'), subs: [
    { value: SubCategory.ADMIN_AND_VIRTUAL_SUPPORT, label: msg('Admin & Virtual Support') },
    { value: SubCategory.FINANCIAL_AND_LEGAL, label: msg('Financial & Legal') },
    { value: SubCategory.STRATEGY_AND_CONSULTING, label: msg('Strategy & Consulting') },
    { value: SubCategory.HR_AND_OPERATIONS, label: msg('HR & Operations') }] },
  { value: Category.MARKETING_AND_SALES, label: msg('Marketing & Sales'), subs: [
    { value: SubCategory.DIGITAL_MARKETING, label: msg('Digital Marketing') },
    { value: SubCategory.SOCIAL_MEDIA_MANAGEMENT, label: msg('Social Media Management') },
    { value: SubCategory.CONTENT_AND_COPYWRITING, label: msg('Content & Copywriting') },
    { value: SubCategory.SALES_AND_LEAD_GEN, label: msg('Sales & Lead Generation') }] },
  { value: Category.DESIGN_AND_CREATIVE, label: msg('Design & Creative'), subs: [
    { value: SubCategory.VISUAL_IDENTITY_AND_BRANDING, label: msg('Visual Identity & Branding') },
    { value: SubCategory.UI_UX_AND_WEB_DESIGN, label: msg('UI/UX & Web Design') },
    { value: SubCategory.MOTION_AND_VIDEO, label: msg('Motion & Video') },
    { value: SubCategory.ILLUSTRATION_AND_PRINT, label: msg('Illustration & Print') }] },
];

const allSubs = CATEGORIES.flatMap((c) => c.subs);
export const categoryOption = (code?: string) => CATEGORIES.find((c) => c.value === code);
export const subOptions = (code?: string) => categoryOption(code)?.subs ?? [];
export const categoryLabel = (code?: string) => categoryOption(code)?.label ?? (code ? code.replace(/_/g, ' ') : '');
export const subCategoryLabel = (code?: string) => allSubs.find((s) => s.value === code)?.label ?? '';
