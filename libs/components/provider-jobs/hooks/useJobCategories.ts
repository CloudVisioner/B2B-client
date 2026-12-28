import { tr } from '../../../i18n';

export function useJobCategories() {
  // ========== CONSTANTS ==========
  const CATEGORY_MAP: Record<string, { label: string; subcategories: string[] }> = {
    'IT_AND_SOFTWARE': {
      label: tr('IT & Software'),
      subcategories: ['WEB_APP_DEVELOPMENT', 'DATA_AND_AI', 'SOFTWARE_TESTING_AND_QA', 'INFRASTRUCTURE_AND_CLOUD'],
    },
    'BUSINESS_SERVICES': {
      label: tr('Business Services'),
      subcategories: ['ADMIN_AND_VIRTUAL_SUPPORT', 'FINANCIAL_AND_LEGAL', 'STRATEGY_AND_CONSULTING', 'HR_AND_OPERATIONS'],
    },
    'MARKETING_AND_SALES': {
      label: tr('Marketing & Sales'),
      subcategories: ['DIGITAL_MARKETING', 'SOCIAL_MEDIA_MANAGEMENT', 'CONTENT_AND_COPYWRITING', 'SALES_AND_LEAD_GEN'],
    },
    'DESIGN_AND_CREATIVE': {
      label: tr('Design & Creative'),
      subcategories: ['VISUAL_IDENTITY_AND_BRANDING', 'UI_UX_AND_WEB_DESIGN', 'MOTION_AND_VIDEO', 'ILLUSTRATION_AND_PRINT'],
    },
  };

  // Subcategory labels for display
  const SUBCATEGORY_LABELS: Record<string, string> = {
    'WEB_APP_DEVELOPMENT': tr('Web & App Development'),
    'DATA_AND_AI': tr('Data & AI'),
    'SOFTWARE_TESTING_AND_QA': tr('Software Testing & QA'),
    'INFRASTRUCTURE_AND_CLOUD': tr('Infrastructure & Cloud'),
    'ADMIN_AND_VIRTUAL_SUPPORT': tr('Admin & Virtual Support'),
    'FINANCIAL_AND_LEGAL': tr('Financial & Legal'),
    'STRATEGY_AND_CONSULTING': tr('Strategy & Consulting'),
    'HR_AND_OPERATIONS': tr('HR & Operations'),
    'DIGITAL_MARKETING': tr('Digital Marketing'),
    'SOCIAL_MEDIA_MANAGEMENT': tr('Social Media Management'),
    'CONTENT_AND_COPYWRITING': tr('Content & Copywriting'),
    'SALES_AND_LEAD_GEN': tr('Sales & Lead Generation'),
    'VISUAL_IDENTITY_AND_BRANDING': tr('Visual Identity & Branding'),
    'UI_UX_AND_WEB_DESIGN': tr('UI/UX & Web Design'),
    'MOTION_AND_VIDEO': tr('Motion & Video'),
    'ILLUSTRATION_AND_PRINT': tr('Illustration & Print'),
  };

  const CATEGORY_NAMES = ['all', ...Object.keys(CATEGORY_MAP)];

  return {
    CATEGORY_NAMES,
    CATEGORY_MAP,
    SUBCATEGORY_LABELS,
  };
}
