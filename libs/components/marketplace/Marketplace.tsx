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
import Flag, { flagCode } from '../common/Flag';
import { tr, msg, currency } from '../../i18n';
import AiLink from '../common/AiLink';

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
    description: msg('Access high-end technical expertise for your business infrastructure.'),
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
    description: msg('Premium operational and strategic support for growing enterprises.'),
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

export { COUNTRIES };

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
  const [sortBy, setSortBy] = useState(initialFilters.sort || msg('Newest'));
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [maxBudget, setMaxBudget] = useState(Math.min(initialFilters.budget ?? BUDGET_MAX, BUDGET_MAX));
  const [activeSubCats, setActiveSubCats] = useState<string[]>(initialFilters.subcategory || []);
  const [selectedLocation, setSelectedLocation] = useState(initialFilters.location || msg('All Countries'));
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
      setSortBy(initialFilters.sort || msg('Newest'));
      setMaxBudget(Math.min(initialFilters.budget ?? BUDGET_MAX, BUDGET_MAX));
      setActiveSubCats(initialFilters.subcategory || []);
      setSelectedLocation(initialFilters.location || msg('All Countries'));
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
    setSelectedLocation(msg('All Countries'));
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
        <h4 className={labelCls}>{tr('Category')}</h4>
        <div className="grid grid-cols-1 gap-2">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => handleCategoryChange(cat.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-base font-semibold transition-all ${selectedCatId === cat.id ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-indigo-900/50' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-200 dark:hover:border-indigo-600 hover:bg-indigo-50/50 dark:hover:bg-indigo-900/20'}`}
            >
              <cat.icon className={`w-5 h-5 ${selectedCatId === cat.id ? 'text-white' : 'text-indigo-600'}`} />
              {tr(cat.name)}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h4 className={labelCls}>{tr('Country')}</h4>
        <div className="relative">
          <select
            value={selectedLocation}
            onChange={(e) => handleLocationChange(e.target.value)}
            style={flagCode(selectedLocation) ? { paddingLeft: '3.25rem' } : undefined}
            className="w-full appearance-none bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg py-3 pl-4 pr-10 text-base dark:text-white focus:outline-none cursor-pointer hover:border-indigo-200 dark:hover:border-indigo-600 transition-colors"
          >
            {COUNTRIES.map(c => (
              <option key={c.name} value={c.name}>{tr(c.name)}</option>
            ))}
          </select>
          <Flag code={flagCode(selectedLocation)} className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 dark:text-slate-500 pointer-events-none" />
        </div>
      </div>

      <div className="space-y-4">
        <h4 className={labelCls}>{tr('Subcategories')}</h4>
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
              <span className="text-base text-slate-600 dark:text-slate-300 group-hover:text-slate-900 dark:group-hover:text-white transition-colors">{tr(item.name)}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-5 pt-4 border-t border-slate-200 dark:border-slate-700">
        <div className="flex items-center justify-between">
          <h4 className={labelCls}>{tr('Budget')}</h4>
          <button
            type="button"
            onClick={() => handleBudgetChange(BUDGET_MAX)}
            className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            {tr('Reset')}
          </button>
        </div>
        <div className="space-y-4">
          <div className="flex justify-between items-center text-base font-bold text-slate-500 dark:text-slate-400">
            <span>{maxBudget < BUDGET_MAX ? tr('Up to') : tr('Any price')}</span>
            <span className="text-slate-900 dark:text-white">
              {maxBudget < BUDGET_MAX ? tr('${maxBudget}/hr', { maxBudget: maxBudget }) : tr('${BUDGET_MAX}+/hr', { BUDGET_MAX: BUDGET_MAX })}
            </span>
          </div>
          <input
            type="range" min="0" max={BUDGET_MAX} step={BUDGET_STEP}
            value={maxBudget}
            aria-label={tr('Maximum hourly budget')}
            onChange={(e) => handleBudgetChange(parseInt(e.target.value))}
            className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <div className="flex justify-between text-xs text-slate-400 dark:text-slate-500 font-medium">
            <span>$0</span>
            <span>{currency()}{BUDGET_MAX}+</span>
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
        <div role="navigation" aria-label={tr('Breadcrumb')} className="flex items-center gap-2 text-sm font-medium text-slate-400 dark:text-slate-500 mb-6">
          <Link href="/" className="hover:text-indigo-600 dark:hover:text-indigo-400">{tr('Home')}</Link>
          <span>/</span>
          <Link href="/marketplace" className="hover:text-indigo-600 dark:hover:text-indigo-400">{tr('Marketplace')}</Link>
          <span>/</span>
          <span className="text-slate-600 dark:text-slate-300">{tr(currentCategory.name)}</span>
        </div>

        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-4">{tr(currentCategory.name)}</h1>
          <p className="text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">
            {tr(currentCategory.description)}
          </p>
        </div>

        {/* Slim AI banner (our gradient) */}
        <div className="mb-10 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-5 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg shadow-indigo-500/20">
          <p className="flex items-center gap-2.5 text-white font-semibold text-base">
            <Sparkles className="w-5 h-5 shrink-0" aria-hidden="true" />
            {tr('Not sure who to pick? Describe your job and we\'ll match you.')}
          </p>
          <AiLink
            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-[#ffffff] px-5 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-50 hover:-translate-y-0.5 transition-all"
          >
            {tr('Try AI match')}
            <ArrowRight className="w-4 h-4" />
          </AiLink>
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
                    placeholder={tr('Search providers by name or skill')}
                    aria-label={tr('Search providers')}
                    className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl py-3 pl-12 pr-4 text-base text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 text-sm font-semibold text-slate-700 dark:text-slate-200"
                >
                  <SlidersHorizontal className="w-4 h-4" />{tr('Filters{value}', { value: activeFilterCount > 0 ? ` (${activeFilterCount})` : '' })}</button>
              </div>
              <div className="flex flex-wrap gap-2" role="group" aria-label={tr('Quick filters')}>
                <button type="button" aria-pressed={verifiedOnly} onClick={toggleVerified} className={chipCls(verifiedOnly)}>
                  <CheckCircle className="w-4 h-4" />{' '}{tr('Verified')}
                </button>
              </div>
            </div>

            <div ref={resultsRef} className="scroll-mt-24 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <p className="text-base text-slate-500 dark:text-slate-400 font-medium">
                {loading && !data ? (
                  <span>{tr('Loading providers...')}</span>
                ) : (
                  <>
                    <span className="text-slate-900 dark:text-white font-bold">{totalCount === 1 ? tr('{n} provider found', { n: totalCount }) : tr('{n} providers found', { n: totalCount })}</span></>
                )}
              </p>

              <div className="relative">
                <div className="flex items-center gap-2 text-base">
                  <span className="text-slate-400 dark:text-slate-500 font-medium">{tr('Sort by')}</span>
                  <button
                    onClick={() => setIsSortOpen(!isSortOpen)}
                    className="flex items-center gap-1.5 font-bold text-indigo-600 focus:outline-none"
                  >
                    {tr(sortBy)}
                    <ChevronDown className={`w-5 h-5 transition-transform ${isSortOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>
                {isSortOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl shadow-xl dark:shadow-2xl z-20 py-1">
                    {[msg('Newest'), msg('Cheapest'), msg('Highest Rated')].map((opt) => (
                      <button
                        key={opt}
                        onClick={() => handleSortChange(opt)}
                        className={`w-full text-left px-4 py-2.5 text-base transition-colors ${sortBy === opt ? 'bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 font-bold' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                      >
                        {tr(opt)}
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
                    <p className="text-slate-600 dark:text-slate-400">{tr('Loading providers...')}</p>
                  </div>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 mb-8">
                  <div className="flex items-center gap-3">
                    <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
                    <div className="flex-1">
                      <h3 className="font-bold text-red-900 dark:text-red-200 mb-1">{tr('Error loading provider organizations')}</h3>
                      <p className="text-sm text-red-700 dark:text-red-300 mb-2">
                        {friendlyError(error, msg('the providers'))}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-4">
                    <button
                      onClick={() => refetch()}
                      className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-semibold"
                    >
                      {tr('Try Again')}
                    </button>
                    <button
                      onClick={() => {
                        setSelectedCatId('it-software');
                        setSortBy(msg('Newest'));
                        resetAllFilters();
                        setTimeout(() => refetch(), 100);
                      }}
                      className="px-4 py-2 bg-white border border-red-300 text-red-700 rounded-lg hover:bg-red-50 transition-colors text-sm font-semibold"
                    >
                      {tr('Reset Filters')}
                    </button>
                  </div>
                </div>
              )}

              {/* Empty state */}
              {!loading && !error && providers.length === 0 && (
                <div className="text-center py-20">
                  <p className="text-slate-600 dark:text-slate-400 text-lg mb-2">{tr('No providers match')}</p>
                  <p className="text-slate-500 dark:text-slate-500 text-sm mb-5">{tr('Try a different search or remove some filters.')}</p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 transition-colors"
                  >
                    {tr('Clear filters')}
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
                    <span>{tr('Prev')}</span>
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
                    <span>{tr('Next')}</span>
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
        <div className="lg:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={tr('Filters')}>
          <button
            type="button"
            aria-label={tr('Close filters')}
            onClick={() => setFiltersOpen(false)}
            className="absolute inset-0 bg-black/50"
          />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] flex flex-col rounded-t-3xl bg-slate-50 dark:bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between px-5 pt-5 pb-3">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{tr('Filters')}</h3>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                aria-label={tr('Close')}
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
                {tr('Reset')}
              </button>
              <button
                type="button"
                onClick={() => setFiltersOpen(false)}
                className="flex-[2] rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"
              >{tr('Show {totalCount} {value}', { totalCount: totalCount, value: totalCount === 1 ? tr('result') : tr('results') })}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Marketplace;
