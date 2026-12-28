export type CategoryId = 'it-software' | 'business' | 'marketing-sales' | 'design-creative';

export interface ServiceSubCategory {
  id: string;
  name: string;
}

export interface CaseStudy {
  title: string;
  metricLabel: string;
  metricValue: string;
  image: string;
}

export interface BackendProviderListItem {
  _id: string;
  // New field names (preferred)
  organizationName?: string;
  organizationDescription?: string;
  organizationHourlyRate?: number;
  organizationLocation?: string;
  organizationImage?: string | string[];
  // Old field names (for backward compatibility)
  orgName?: string;
  orgDescription?: string;
  startingRate?: number;
  location?: string;
  orgLogoImages?: string[];
  // Common fields
  orgAverageRating?: number | null;
  reviewsCount: number;
  orgTotalProjects: number;
  orgResponseTimeAvg: string;
  organizationCountry: string;
  orgCity?: string; // Optional - not always returned by backend
  flag: string;
  budgetRange?: string | number | null; // Budget range as string (e.g., "1000-10000") or number
      categoryId: string | string[];
      subCategory: string | string[];
  serviceTitle: string;
  avatar: string;
  badges: string[];
  color: string;
  isDemo?: boolean;
  orgTotalLikes: number;
  orgTotalViews: number;
  industries?: string[] | null;
  createdAt: string;
}

export interface Provider {
  id: string;
      categoryId: CategoryId | CategoryId[];
      subCategory: string | string[];
  serviceTitle: string;
  name: string;
  description: string;
  bio: string;
  icon: any;
  avatar: string;
  badges: string[];
  rating: number;
  reviewsCount: number;
  projectsCompleted: number;
  responseTime: string;
  startingRate: number;
  budgetRange?: string | number | null; // Budget range as string (e.g., "1000-10000") or number
  location: string;
  city?: string;
  flag: string;
  expertise: string[];
  caseStudies: CaseStudy[];
  color: string;
  establishmentYear?: number;
  teamSize?: number;
  industries?: string[];
  minProjectSize?: number;
  isDemo?: boolean;
  orgTotalLikes?: number;
  orgTotalViews?: number;
  orgWebsiteUrl?: string;
  email?: string;
  phone?: string;
  linkedIn?: string;
  twitter?: string;
  github?: string;
  /** ISO date from API — used for marketplace “Newest” sort */
  createdAt?: string;
}

export interface ServiceCategory {
  id: CategoryId;
  name: string;
  description: string;
  icon: any;
  subCategories: ServiceSubCategory[];
  count: string;
  color: string;
}

