import { SubCategory } from '../../graphql/schema.generated';
import { CATEGORIES } from '../../utils/categories';

/* ═══════════════════════════════════════════════════════════
   Category and SubCategory Options
   ═══════════════════════════════════════════════════════════ */
export const SUBCATEGORIES: Record<string, { value: SubCategory; label: string }[]> = Object.fromEntries(CATEGORIES.map((c) => [c.value, c.subs]));
