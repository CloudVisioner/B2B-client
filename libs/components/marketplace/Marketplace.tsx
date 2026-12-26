import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { friendlyError } from '../../utils/friendlyError';
import { useQuery } from '@apollo/client';
import { 
  Search, ChevronDown, Shield, Cloud, Network, 
  Headphones, Database, FileCode, Star, 
  CheckCircle, ArrowRight, ChevronLeft, ChevronRight,
  Code, Briefcase, Megaphone, Palette, Calculator, Scale, Target, PenTool, Layout, Video, MapPin, Building2, DollarSign, Users, Loader2, AlertCircle,
  SlidersHorizontal, X, Sparkles
} from 'lucide-react';
import { CategoryId, ServiceCategory, Provider } from '../../types/index';
import { GET_PROVIDERS_BY_CATEGORY, GET_PROVIDERS_SORTED } from '../../../apollo/user/query';
import { mapBackendProviderToList, mapSortOption, mapCategoryToBackend, mapSubCategoryToBackend, mapSubCategoryFromBackend } from '../../utils/providerMapper';
import { GRAPHQL_URL } from '@/config/urls';
import ProviderCard from './ProviderCard';
import { COUNTRIES, BUDGET_MAX, BUDGET_STEP } from './providerDisplay';

/** Lower bound of a budget string for "max $/hr" filtering (e.g. "4000-8000" → 4000, not 40008000). */
function parseBudgetRangeLowerBound(raw: string): number | null {
  const t = raw.trim();
  if (!t) return null;
  if (t.includes('-')) {
    const parts = t
      .split('-')
      .map((p) => parseFloat(String(p).replace(/[^0-9.]/g, '')))
      .filter((n) => Number.isFinite(n) && n > 0);
    if (parts.length === 0) return null;
    return Math.min(...parts);
  }
  const n = parseFloat(t.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) && n > 0 ? n : null;
}

/** Numeric rate used for marketplace budget slider (hourly first, else parsed budgetRange). */
function effectiveProviderRateCap(provider: Provider): number | null {
  const hourly = Number(provider.startingRate);
  if (Number.isFinite(hourly) && hourly > 0) {
    return hourly;
  }
  if (provider.budgetRange == null) return null;
  const raw =
    typeof provider.budgetRange === 'string' ? provider.budgetRange : String(provider.budgetRange);
  return parseBudgetRangeLowerBound(raw);
}

export const CATEGORIES: ServiceCategory[] = [
  {
    id: 'it-software',
    name: 'IT & Software',
    description: 'Access high-end technical expertise for your business infrastructure.',
    icon: Code,
    color: 'bg-indigo-50 text-indigo-600',
    count: '1,200+',
    subCategories: [
      { id: 'web-app-development', name: 'Web & App Development' },
      { id: 'data-ai', name: 'Data & AI' },
      { id: 'software-testing-qa', name: 'Software Testing & QA' },
      { id: 'infrastructure-cloud', name: 'Infrastructure & Cloud' }
    ]
  },
  {
    id: 'business',
    name: 'Business Services',
    description: 'Premium operational and strategic support for growing enterprises.',
    icon: Briefcase,
    color: 'bg-emerald-50 text-emerald-600',
    count: '950+',
    subCategories: [
      { id: 'admin-virtual-support', name: 'Admin & Virtual Support' },
      { id: 'financial-legal', name: 'Financial & Legal' },
      { id: 'strategy-consulting', name: 'Strategy & Consulting' },
      { id: 'hr-operations', name: 'HR & Operations' }
    ]
  },
  {
    id: 'marketing-sales',
    name: 'Marketing & Sales',
    description: 'Grow your reach with data-driven marketing and performance sales.',
    icon: Megaphone,
    color: 'bg-orange-50 text-orange-600',
    count: '870+',
    subCategories: [
      { id: 'digital-marketing', name: 'Digital Marketing' },
      { id: 'social-media-management', name: 'Social Media Management' },
      { id: 'content-copywriting', name: 'Content & Copywriting' },
      { id: 'sales-lead-gen', name: 'Sales & Lead Gen' }
    ]
  },
  {
    id: 'design-creative',
    name: 'Design & Creative',
    description: 'Build your identity with world-class visual design and branding.',
    icon: Palette,
    color: 'bg-pink-50 text-pink-600',
    count: '1,500+',
    subCategories: [
      { id: 'visual-identity-branding', name: 'Visual Identity & Branding' },
      { id: 'uiux-web-design', name: 'UI/UX & Web Design' },
      { id: 'motion-video', name: 'Motion & Video' },
      { id: 'illustrative-print', name: 'Illustrative & Print' }
    ]
  }
];

export { COUNTRIES };

export const ALL_PROVIDERS: Provider[] = [
  { 
    id: 'fs4o8o3hfuhgf7sfh', 
    categoryId: 'it-software', 
    subCategory: 'infrastructure-cloud', 
    serviceTitle: "Advanced Threat Intelligence",
    name: "Fortress Cyber Defense", 
    description: "High-end threat intelligence and managed detection for growing enterprises.", 
    bio: "Established in 2015, Fortress has pioneered a human-centric approach to digital security. Our team consists of former government intelligence officers and startup veterans.",
    icon: Shield, 
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200&h=200',
    badges: ["TOP RATED", "VERIFIED"], 
    rating: 4.9, 
    reviewsCount: 42,
    projectsCompleted: 128,
    responseTime: '< 2 hours',
    startingRate: 150,
    location: 'United States',
    city: 'San Francisco',
    flag: '🇺🇸',
    expertise: ['Strategy', 'Data', 'Operations', 'IT Systems'],
    caseStudies: [
      { title: 'Global Logistics Optimization', metricLabel: 'REVENUE', metricValue: '+40%', image: '' },
      { title: 'Retail Digital Transformation', metricLabel: 'OPEX', metricValue: '-25%', image: '' }
    ],
    color: "bg-blue-50 text-blue-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf2", 
    categoryId: 'it-software', 
    subCategory: 'infrastructure-cloud', 
    serviceTitle: "Azure Global Migration",
    name: "Azure Scale Systems", 
    description: "Cloud native experts helping SMEs scale globally on Azure and AWS ecosystems.", 
    bio: "We specialize in complex cloud migrations and architecture optimization for global operations.",
    icon: Cloud, 
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200&h=200',
    badges: ["CLOUD PARTNER"], 
    rating: 5.0, 
    reviewsCount: 12,
    projectsCompleted: 84,
    responseTime: '< 1 hour',
    startingRate: 200,
    location: 'Germany',
    city: 'Berlin',
    flag: '🇩🇪',
    expertise: ['Cloud Architecture', 'DevOps', 'Azure', 'AWS'],
    caseStudies: [
      { title: 'SaaS Platform Scalability', metricLabel: 'UPTIME', metricValue: '99.99%', image: '' }
    ],
    color: "bg-sky-50 text-sky-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf3", 
    categoryId: 'it-software', 
    subCategory: 'web-app-development', 
    serviceTitle: "Full-Stack Web Development",
    name: "CodeCraft Solutions", 
    description: "Enterprise-grade web applications built with modern frameworks and best practices.", 
    bio: "We build scalable web applications that power businesses worldwide.",
    icon: FileCode, 
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200',
    badges: ["VERIFIED"], 
    rating: 4.7, 
    reviewsCount: 56,
    projectsCompleted: 192,
    responseTime: '< 3 hours',
    startingRate: 140,
    location: 'United States',
    city: 'New York',
    flag: '🇺🇸',
    expertise: ['React', 'Node.js', 'TypeScript', 'AWS'],
    caseStudies: [],
    color: "bg-purple-50 text-purple-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf4", 
    categoryId: 'business', 
    subCategory: 'financial-legal', 
    serviceTitle: "Tax & Financial Strategy",
    name: "Precision Ledger", 
    description: "Full-service accounting and tax advisory for high-growth startups.", 
    bio: "Financial excellence for the modern age.",
    icon: Calculator, 
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200', 
    badges: ["VERIFIED", "TOP RATED"], 
    rating: 4.9, 
    reviewsCount: 89, 
    projectsCompleted: 210, 
    responseTime: '< 3 hours', 
    startingRate: 120, 
    location: 'United Kingdom', 
    city: 'London', 
    flag: '🇬🇧', 
    expertise: ['Tax', 'Audit', 'M&A'], 
    caseStudies: [], 
    color: "bg-emerald-50 text-emerald-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf5", 
    categoryId: 'business', 
    subCategory: 'strategy-consulting', 
    serviceTitle: "Business Strategy Consulting",
    name: "Strategic Edge Partners", 
    description: "Transform your business with data-driven strategy and execution excellence.", 
    bio: "Helping businesses achieve their strategic goals through expert consulting.",
    icon: Target, 
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=200&h=200',
    badges: ["TOP RATED"], 
    rating: 4.8, 
    reviewsCount: 67,
    projectsCompleted: 145,
    responseTime: '< 4 hours',
    startingRate: 250,
    location: 'United States',
    city: 'Chicago',
    flag: '🇺🇸',
    expertise: ['Strategy', 'Consulting', 'Growth'],
    caseStudies: [],
    color: "bg-amber-50 text-amber-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf6", 
    categoryId: 'marketing-sales', 
    subCategory: 'digital-marketing', 
    serviceTitle: "Digital Marketing Excellence",
    name: "Growth Marketing Pro", 
    description: "Data-driven digital marketing campaigns that deliver measurable ROI.", 
    bio: "We help businesses grow through strategic digital marketing.",
    icon: Megaphone, 
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&q=80&w=200&h=200',
    badges: ["VERIFIED"], 
    rating: 4.6, 
    reviewsCount: 78,
    projectsCompleted: 167,
    responseTime: '< 2 hours',
    startingRate: 110,
    location: 'United States',
    city: 'Los Angeles',
    flag: '🇺🇸',
    expertise: ['SEO', 'PPC', 'Social Media'],
    caseStudies: [],
    color: "bg-orange-50 text-orange-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf7", 
    categoryId: 'marketing-sales', 
    subCategory: 'content-copywriting', 
    serviceTitle: "Content Strategy & Copywriting",
    name: "Content Masters", 
    description: "Compelling content that converts visitors into customers.", 
    bio: "We create content that drives engagement and conversions.",
    icon: PenTool, 
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200',
    badges: ["TOP RATED"], 
    rating: 4.9, 
    reviewsCount: 45,
    projectsCompleted: 98,
    responseTime: '< 1 hour',
    startingRate: 95,
    location: 'United Kingdom',
    city: 'Manchester',
    flag: '🇬🇧',
    expertise: ['Copywriting', 'Content Strategy', 'SEO'],
    caseStudies: [],
    color: "bg-rose-50 text-rose-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf8", 
    categoryId: 'design-creative', 
    subCategory: 'uiux-web-design', 
    serviceTitle: "Enterprise UI/UX Audit",
    name: "Pixel Perfect UI", 
    description: "Modern interface design and user experience research for digital products.", 
    bio: "Design that drives user engagement and conversion.",
    icon: Layout, 
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=200&h=200', 
    badges: ["TOP RATED"], 
    rating: 5.0, 
    reviewsCount: 34, 
    projectsCompleted: 45, 
    responseTime: '< 4 hours', 
    startingRate: 180, 
    location: 'France', 
    city: 'Paris', 
    flag: '🇫🇷', 
    expertise: ['UI', 'UX', 'Research', 'Figma'], 
    caseStudies: [], 
    color: "bg-pink-50 text-pink-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf9", 
    categoryId: 'design-creative', 
    subCategory: 'visual-identity-branding', 
    serviceTitle: "Brand Identity Design",
    name: "Brand Forge Studio", 
    description: "Complete brand identity packages that tell your story.", 
    bio: "We create memorable brand identities that resonate with audiences.",
    icon: Palette, 
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=200&h=200',
    badges: ["VERIFIED"], 
    rating: 4.8, 
    reviewsCount: 52,
    projectsCompleted: 76,
    responseTime: '< 5 hours',
    startingRate: 160,
    location: 'Germany',
    city: 'Munich',
    flag: '🇩🇪',
    expertise: ['Branding', 'Logo Design', 'Identity'],
    caseStudies: [],
    color: "bg-violet-50 text-violet-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf10", 
    categoryId: 'it-software', 
    subCategory: 'data-ai', 
    serviceTitle: "AI & Machine Learning Solutions",
    name: "DataMind AI", 
    description: "Cutting-edge AI solutions to transform your business operations.", 
    bio: "We leverage AI to solve complex business challenges.",
    icon: Database, 
    avatar: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=200&h=200',
    badges: ["VERIFIED", "TOP RATED"], 
    rating: 4.9, 
    reviewsCount: 91,
    projectsCompleted: 203,
    responseTime: '< 2 hours',
    startingRate: 220,
    location: 'United States',
    city: 'Seattle',
    flag: '🇺🇸',
    expertise: ['AI', 'ML', 'Data Science', 'Python'],
    caseStudies: [],
    color: "bg-cyan-50 text-cyan-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf11", 
    categoryId: 'it-software', 
    subCategory: 'software-testing-qa', 
    serviceTitle: "QA & Testing Services",
    name: "Quality Assurance Pro", 
    description: "Comprehensive testing services to ensure your software is bug-free.", 
    bio: "We ensure your software meets the highest quality standards.",
    icon: CheckCircle, 
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=200&h=200',
    badges: ["VERIFIED"], 
    rating: 4.7, 
    reviewsCount: 38,
    projectsCompleted: 112,
    responseTime: '< 3 hours',
    startingRate: 130,
    location: 'India',
    city: 'Bangalore',
    flag: '🇮🇳',
    expertise: ['Testing', 'QA', 'Automation'],
    caseStudies: [],
    color: "bg-teal-50 text-teal-600" 
  },
  { 
    id: "fs4o8o3hfuhgf7sf12", 
    categoryId: 'business', 
    subCategory: 'hr-operations', 
    serviceTitle: "HR & Talent Management",
    name: "TalentBridge HR", 
    description: "Strategic HR solutions to attract, retain, and develop top talent.", 
    bio: "We help companies build winning teams.",
    icon: Users, 
    avatar: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&q=80&w=200&h=200',
    badges: ["TOP RATED"], 
    rating: 4.8, 
    reviewsCount: 63,
    projectsCompleted: 134,
    responseTime: '< 4 hours',
    startingRate: 135,
    location: 'United Kingdom',
    city: 'Birmingham',
    flag: '🇬🇧',
    expertise: ['HR', 'Recruitment', 'Talent'],
    caseStudies: [],
    color: "bg-indigo-50 text-indigo-600" 
  },
];

interface MarketplaceFilters {
  subcategory?: string[];
  location?: string;
  budget?: number;
  sort?: string;
  page?: number;
  search?: string;
  /** quick chips (only 'verified' for now) */
  chips?: string[];
}

interface MarketplaceProps {
  initialCategory: CategoryId;
  initialFilters?: MarketplaceFilters;
  onSelectProvider: (id: string) => void;
  onFilterChange?: (filters: { category?: CategoryId } & MarketplaceFilters) => void;
}

const Marketplace: React.FC<MarketplaceProps> = ({ 
  initialCategory, 
  initialFilters = {},
  onSelectProvider,
  onFilterChange 
}) => {
  // ========== HOOKS & STATE ==========
  const [selectedCatId, setSelectedCatId] = useState<CategoryId>(initialCategory);
  const [sortBy, setSortBy] = useState(initialFilters.sort || 'Newest');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [maxBudget, setMaxBudget] = useState(Math.min(initialFilters.budget ?? BUDGET_MAX, BUDGET_MAX));
  const [activeSubCats, setActiveSubCats] = useState<string[]>(initialFilters.subcategory || []);
  const [selectedLocation, setSelectedLocation] = useState(initialFilters.location || 'All Countries');
  const [currentPage, setCurrentPage] = useState(initialFilters.page || 1);
  const [searchQuery, setSearchQuery] = useState(initialFilters.search || '');
  // Quick filter chips above the results (applied in the browser, on top of the other filters)
  const [verifiedOnly, setVerifiedOnly] = useState(!!initialFilters.chips?.includes('verified'));
  const [filtersOpen, setFiltersOpen] = useState(false); // bottom sheet on phones
  const resultsRef = useRef<HTMLDivElement>(null);
  const [searchInput, setSearchInput] = useState(initialFilters.search || '');
  const itemsPerPage = 9;
  /** Backend fetch size: subcategory + budget are applied client-side, so we must load enough rows first. */
  
  const isInitialMount = useRef(true);
  const lastFiltersRef = useRef<string>('');

  const currentCategory = CATEGORIES.find(c => c.id === selectedCatId)!;
  
  // Helper function to convert relative image paths to full URLs
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return '';
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    const apiUrl = GRAPHQL_URL;
    const baseUrl = apiUrl.replace('/graphql', '');
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${baseUrl}/${cleanPath}`;
  };
  
  const backendCategoryId = mapCategoryToBackend(selectedCatId);
  const backendSortBy = mapSortOption(sortBy);
  
  const queryVariables = useMemo(() => {
    // Validate categoryId - must be a valid backend category
    if (!backendCategoryId || !['IT_AND_SOFTWARE', 'BUSINESS_SERVICES', 'MARKETING_AND_SALES', 'DESIGN_AND_CREATIVE'].includes(backendCategoryId)) {
      console.warn('Invalid categoryId:', backendCategoryId);
      return null;
    }

    const input: any = {
      categoryId: backendCategoryId,
      // The backend filters and paginates, so count and pages are always correct
      page: currentPage,
      limit: itemsPerPage,
      sortBy: ['createdAt', 'organizationHourlyRate', 'orgAverageRating'].includes(backendSortBy)
        ? backendSortBy
        : 'createdAt',
    };

    if (activeSubCats.length > 0) {
      input.subCategories = activeSubCats.map((id) => mapSubCategoryToBackend(id));
    }
    if (selectedLocation && selectedLocation !== 'All Countries') {
      input.location = selectedLocation;
    }
    if (maxBudget < BUDGET_MAX) {
      input.maxBudget = maxBudget;
    }
    if (verifiedOnly) {
      input.verifiedOnly = true;
    }
    if (searchQuery.trim()) {
      input.searchQuery = searchQuery.trim();
    }

    return { input };
  }, [backendCategoryId, selectedLocation, backendSortBy, currentPage, itemsPerPage, activeSubCats, maxBudget, verifiedOnly, searchQuery]);
  
  // ========== APOLLO REQUESTS ==========
  const useSortedQuery = true;
  const shouldSkip = !backendCategoryId || !queryVariables || !['IT_AND_SOFTWARE', 'BUSINESS_SERVICES', 'MARKETING_AND_SALES', 'DESIGN_AND_CREATIVE'].includes(backendCategoryId);
  
  const { data: freshData, previousData, loading, error, refetch } = useQuery(
    useSortedQuery ? GET_PROVIDERS_SORTED : GET_PROVIDERS_BY_CATEGORY,
    {
      variables: queryVariables || { 
        input: { 
          categoryId: 'IT_AND_SOFTWARE', 
          page: 1, 
          limit: 100, // Fetch more for client-side filtering
          sortBy: 'createdAt'
        } 
      },
      fetchPolicy: 'cache-and-network',
      notifyOnNetworkStatusChange: true,
      skip: shouldSkip, // Skip query if category is not set or invalid
      errorPolicy: 'all' // Continue even if there are errors
    }
  );

  const data = freshData ?? previousData;

  // ========== LIFECYCLES ==========
  useEffect(() => {
    if (error) {
      console.error('Marketplace query error:', {
        message: error.message,
        graphQLErrors: error.graphQLErrors,
        networkError: error.networkError,
        variables: queryVariables
      });
    }
  }, [error, queryVariables]);
  
  useEffect(() => {
    setSelectedCatId(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (isInitialMount.current) {
      setSortBy(initialFilters.sort || 'Newest');
      setMaxBudget(Math.min(initialFilters.budget ?? BUDGET_MAX, BUDGET_MAX));
      setActiveSubCats(initialFilters.subcategory || []);
      setSelectedLocation(initialFilters.location || 'All Countries');
      setCurrentPage(initialFilters.page || 1);
      setSearchQuery(initialFilters.search || '');
      isInitialMount.current = false;
    }
  }, []);

  useEffect(() => {
    if (isInitialMount.current) {
      lastFiltersRef.current = JSON.stringify({
        category: selectedCatId,
        subcategory: activeSubCats,
        location: selectedLocation,
        budget: maxBudget,
        sort: sortBy,
        page: currentPage,
        search: searchQuery,
        chips: (verifiedOnly ? ['verified'] : []),
      });
      return;
    }
    
    if (!onFilterChange) return;
    
    const currentFiltersString = JSON.stringify({
      category: selectedCatId,
      subcategory: activeSubCats,
      location: selectedLocation,
      budget: maxBudget,
      sort: sortBy,
      page: currentPage,
      search: searchQuery,
      chips: (verifiedOnly ? ['verified'] : []),
    });
    
    if (currentFiltersString !== lastFiltersRef.current) {
      lastFiltersRef.current = currentFiltersString;
      
      const timeoutId = setTimeout(() => {
        onFilterChange({
          category: selectedCatId,
          subcategory: activeSubCats.length > 0 ? activeSubCats : undefined,
          location: selectedLocation !== 'All Countries' ? selectedLocation : undefined,
          budget: maxBudget < BUDGET_MAX ? maxBudget : undefined,
          sort: sortBy !== 'Newest' ? sortBy : undefined,
          page: currentPage > 1 ? currentPage : undefined,
          search: searchQuery || undefined,
          chips: (verifiedOnly ? ['verified'] : []),
        });
      }, 100);
      
      return () => clearTimeout(timeoutId);
    }
  }, [selectedCatId, activeSubCats, selectedLocation, maxBudget, sortBy, currentPage, searchQuery, verifiedOnly, onFilterChange]);
  
  // ========== COMPUTED VALUES ==========
  const providers = useMemo(() => {
    if (!data) return [];
    const list = data?.getProvidersSorted?.list || [];
    // The backend already applied category, subcategory, country, budget, verified, search, sort and the page
    return list.map(mapBackendProviderToList).filter((provider) => provider.id && provider.name);
  }, [data]);

  // Total number of matches on the server (not just this page)
  const totalCount: number = data?.getProvidersSorted?.metaCounter?.[0]?.total ?? data?.getProvidersSorted?.metaCounter?.total ?? 0;
  const totalPages = Math.ceil(totalCount / itemsPerPage);
  const paginatedProviders = providers;

  // If the filters shrink the result and the current page no longer exists, go to the last page
  useEffect(() => {
    if (!loading && totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [loading, totalPages, currentPage]);

  // ========== HANDLERS ==========
  const toggleSubCat = (id: string) => {
    setActiveSubCats(prev => {
      const newSubCats = prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id];
      setCurrentPage(1); // Reset to page 1 when filter changes
      return newSubCats;
    });
  };

  const handleCategoryChange = (categoryId: CategoryId) => {
    setSelectedCatId(categoryId);
    setActiveSubCats([]); // Reset subcategories when category changes
    setCurrentPage(1);
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    setIsSortOpen(false);
    setCurrentPage(1);
  };

  const handleLocationChange = (location: string) => {
    setSelectedLocation(location);
    setCurrentPage(1);
  };

  const handleBudgetChange = (budget: number) => {
    setMaxBudget(budget);
    setCurrentPage(1);
  };

  const toggleVerified = () => {
    setVerifiedOnly((prev) => !prev);
    setCurrentPage(1);
  };

  const activeFilterCount =
    activeSubCats.length +
    (selectedLocation !== 'All Countries' ? 1 : 0) +
    (maxBudget < BUDGET_MAX ? 1 : 0);

  const resetAllFilters = () => {
    setActiveSubCats([]);
    setSelectedLocation('All Countries');
    setMaxBudget(BUDGET_MAX);
    setSearchQuery('');
    setSearchInput('');
    setVerifiedOnly(false);
    setCurrentPage(1);
  };

  // Typing in the search box updates the real query after a short pause (saves backend calls)
  useEffect(() => {
    const t = setTimeout(() => {
      if (searchInput.trim() !== searchQuery) {
        setSearchQuery(searchInput.trim());
        setCurrentPage(1);
      }
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput, searchQuery]);

  // When the page changes, scroll smoothly back to the top of the results.
  const firstPageRender = useRef(true);
  useEffect(() => {
    if (firstPageRender.current) {
      firstPageRender.current = false;
      return;
    }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    resultsRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }, [currentPage]);

  // Lock page scroll while the filter sheet is open (phones)
  useEffect(() => {
    if (!filtersOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [filtersOpen]);

  // ========== RENDER ==========
  const labelCls = 'text-sm font-bold text-slate-500 dark:text-slate-400';

  // Same filters are shown in the sidebar (desktop) and in the bottom sheet (phones)
  const filtersPanel = (
    <div className="space-y-8">
      <div className="space-y-4">
        <h4 className={labelCls}>Category</h4>
        <div className="grid grid-cols-1 gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-base font-semibold transition-all ${selectedCatId === cat.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-indigo-900/50' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-200 dark:hover:border-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20'}`}
            >
              <cat.icon className={`w-5 h-5 ${selectedCatId === cat.id ? 'text-white' : 'text-indigo-600'}`} />
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h4 className={labelCls}>Country</h4>
        <div className="relative">
          <select
            value={selectedLocation}
            onChange={(e) => handleLocationChange(e.target.value)}
            className="w-full appearance-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-3 pl-4 pr-10 text-base dark:text-white focus:outline-none cursor-pointer hover:border-indigo-200 dark:hover:border-indigo-600 transition-colors"
          >
            {COUNTRIES.map(c => (
              <option key={c.name} value={c.name}>{c.flag} &nbsp; {c.name}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none" />
        </div>
      </div>

      <div className="space-y-4">
        <h4 className={labelCls}>Subcategories</h4>
        <div className="space-y-3">
          {currentCategory.subCategories.map((item) => (
            <label key={item.id} className="flex items-center gap-3 cursor-pointer group">
              <div className="relative flex items-center justify-center">
                <input
                  type="checkbox"
                  className="peer appearance-none w-5 h-5 border border-slate-200 dark:border-slate-600 rounded checked:bg-indigo-600 checked:border-indigo-600 transition-all bg-white dark:bg-slate-700"
                  checked={activeSubCats.includes(item.id)}
                  onChange={() => toggleSubCat(item.id)}
                />
                <CheckCircle className="absolute w-3.5 h-3.5 text-white opacity-0 peer-checked:opacity-100 transition-opacity" />
              </div>
              <span className="text-base text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{item.name}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <h4 className={labelCls}>Budget</h4>
          <button
            type="button"
            onClick={() => handleBudgetChange(BUDGET_MAX)}
            className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            Reset
          </button>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between items-center text-base font-bold text-slate-500 dark:text-slate-400">
            <span>{maxBudget < BUDGET_MAX ? 'Up to' : 'Any price'}</span>
            <span className="text-slate-900 dark:text-white">
              {maxBudget < BUDGET_MAX ? `$${maxBudget}/hr` : `$${BUDGET_MAX}+/hr`}
            </span>
          </div>
          <input
            type="range" min="0" max={BUDGET_MAX} step={BUDGET_STEP}
            value={maxBudget}
            aria-label="Maximum hourly budget"
            onChange={(e) => handleBudgetChange(parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 font-medium">
            <span>$0</span>
            <span>${BUDGET_MAX}+</span>
          </div>
        </div>
      </div>
    </div>
  );

  const chipCls = (on: boolean) =>
    `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-sm font-semibold transition-all ${
      on
        ? 'bg-indigo-600 border-indigo-600 text-white shadow-sm'
        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-300'
    }`;

  return (
    <div className="bg-slate-50 dark:bg-slate-800 min-h-screen py-10 transition-colors">
      <div className="max-w-7xl mx-auto px-4">
        <div role="navigation" aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-medium text-slate-400 dark:text-slate-500 mb-6">
          <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400">Home</Link>
          <span>/</span>
          <Link href="/marketplace" className="hover:text-indigo-600 dark:hover:text-indigo-400">Marketplace</Link>
          <span>/</span>
          <span className="text-slate-600 dark:text-slate-300">{currentCategory.name}</span>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">{currentCategory.name}</h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
            {currentCategory.description}
          </p>
        </div>

        {/* Slim AI banner (our gradient) */}
        <div className="mb-10 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-5 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-indigo-500/20">
          <p className="flex items-center gap-2.5 text-white font-semibold text-base">
            <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
            Not sure who to pick? Describe your job and we&apos;ll match you.
          </p>
          <Link
            href="/post-job"
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#ffffff] px-5 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50 hover:-translate-y-0.5 transition-all"
          >
            Try AI match
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar (desktop) */}
          <aside className="hidden lg:block w-64 shrink-0">{filtersPanel}</aside>

          <div className="flex-1 min-w-0">
            {/* Search + quick chips */}
            <div className="mb-6 space-y-4">
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" aria-hidden="true" />
                  <input
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search providers by name or skill"
                    aria-label="Search providers"
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </button>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Quick filters">
                <button type="button" aria-pressed={verifiedOnly} onClick={toggleVerified} className={chipCls(verifiedOnly)}>
                  <CheckCircle className="w-4 h-4" /> Verified
                </button>
              </div>
            </div>

            <div ref={resultsRef} className="scroll-mt-24 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <p className="text-base text-slate-500 dark:text-slate-400 font-medium">
                {loading && !data ? (
                  <span>Loading providers...</span>
                ) : (
                  <>
                    <span className="text-slate-900 dark:text-white font-bold">{totalCount}</span> {totalCount === 1 ? 'provider' : 'providers'} found
                  </>
                )}
              </p>

              <div className="relative">
                <div className="flex items-center gap-2 text-base">
                  <span className="text-slate-400 dark:text-slate-500 font-medium">Sort by</span>
                  <button
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    className="flex items-center gap-1.5 font-bold text-indigo-600 focus:outline-none"
                  >
                    {sortBy}
                    <ChevronDown className={`w-5 h-5 transition-transform ${isSortOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>
                {isSortOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl dark:shadow-2xl z-20 py-1">
                    {['Newest', 'Cheapest', 'Highest Rated'].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleSortChange(opt)}
                        className={`w-full text-left px-4 py-2.5 text-base transition-colors ${sortBy === opt ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="w-full">
              {/* Loading State */}
              {loading && providers.length === 0 && (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center">
                    <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mx-auto mb-4" />
                    <p className="text-slate-600 dark:text-slate-400">Loading providers...</p>
                  </div>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 mb-8">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                    <div className="flex-1">
                      <h3 className="font-bold text-red-900 dark:text-red-200 mb-1">Error loading provider organizations</h3>
                      <p className="text-sm text-red-700 dark:text-red-300 mb-2">
                        {friendlyError(error, 'the providers')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-4">
                    <button
                      onClick={() => refetch()}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold"
                    >
                      Try Again
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCatId('it-software');
                        setSortBy('Newest');
                        resetAllFilters();
                        setTimeout(() => refetch(), 100);
                      }}
                      className="px-4 py-2 bg-white border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors text-sm font-semibold"
                    >
                      Reset Filters
                    </button>
                  </div>
                </div>
              )}

              {/* Empty state */}
              {!loading && !error && providers.length === 0 && (
                <div className="text-center py-20">
                  <p className="text-slate-600 dark:text-slate-400 text-lg mb-2">No providers match</p>
                  <p className="text-slate-500 dark:text-slate-500 text-sm mb-5">Try a different search or remove some filters.</p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    Clear filters
                  </button>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-8">
                {paginatedProviders.map((provider) => (
                  <ProviderCard
                    key={provider.id}
                    provider={provider}
                    onSelect={onSelectProvider}
                    resolveImage={getImageUrl}
                  />
                ))}
              </div>

              {/* Pagination - Below Products */}
              {!loading && !error && totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-8">
                  <button
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                    disabled={currentPage === 1 || loading}
                    className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Prev</span>
                  </button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => {
                      let pageNum: number;
                      if (totalPages <= 10) {
                        pageNum = i + 1;
                      } else if (currentPage <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 4) {
                        pageNum = totalPages - 9 + i;
                      } else {
                        pageNum = currentPage - 4 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          disabled={loading}
                          className={`w-10 h-10 text-sm font-semibold rounded-lg transition-colors ${
                            currentPage === pageNum
                              ? 'bg-indigo-600 dark:bg-indigo-500 text-white'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                    disabled={currentPage === totalPages || loading}
                    className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Filters bottom sheet (phones) */}
      {filtersOpen && (
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Filters">
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] flex flex-col rounded-t-3xl bg-slate-50 dark:bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Filters</h3>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label="Close"
                className="p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 pb-4">{filtersPanel}</div>
            <div className="flex gap-3 border-t border-slate-200 dark:border-slate-700 px-5 py-4">
              <button
                type="button"
                onClick={resetAllFilters}
                className="flex-1 rounded-xl border border-slate-300 dark:border-slate-600 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="flex-[2] rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"
              >
                Show {totalCount} {totalCount === 1 ? 'result' : 'results'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
