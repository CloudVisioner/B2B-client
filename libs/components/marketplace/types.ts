import { CategoryId } from '../../types/index';

export interface MarketplaceFilters {
  subcategory?: string[];
  location?: string;
  budget?: number;
  sort?: string;
  page?: number;
  search?: string;
}

export type MarketplaceProps =
  {
    initialCategory: CategoryId; initialFilters?: MarketplaceFilters; onSelectProvider: (id: string) => void;
    onFilterChange?: (filters: { category?: CategoryId } & MarketplaceFilters) => void;
  };
