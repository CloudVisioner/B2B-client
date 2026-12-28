/** Search, category filter and sort of the job list, done in the browser. */
import { ServiceRequest } from './types';

type FilterAndSortJobsProps =
  {
    openRequests: ServiceRequest[]; searchQuery: string; selectedCategory: string; selectedSubcategory: string;
    sortBy: "newest" | "budget" | "urgent";
  };

export function filterAndSortJobs({ openRequests, searchQuery, selectedCategory, selectedSubcategory, sortBy }: FilterAndSortJobsProps) {
  // ========== UTILITIES ==========
  let filteredJobs = openRequests.filter(job => {
    const matchesSearch = !searchQuery || 
      job.reqTitle?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.reqDescription?.toLowerCase().includes(searchQuery.toLowerCase());
    // Match category - backend uses values like IT_AND_SOFTWARE
    const matchesCategory = selectedCategory === 'all' || job.reqCategory === selectedCategory;
    // Match subcategory - backend uses values like WEB_APP_DEVELOPMENT
    const matchesSubcategory = selectedSubcategory === 'all' || job.reqSubCategory === selectedSubcategory;
    return matchesSearch && matchesCategory && matchesSubcategory;
  });

  // Sort jobs
  filteredJobs = [...filteredJobs].sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      case 'budget':
        // Extract budget numbers for comparison
        const budgetA = parseFloat(a.reqBudgetRange?.replace(/[^0-9.]/g, '') || '0');
        const budgetB = parseFloat(b.reqBudgetRange?.replace(/[^0-9.]/g, '') || '0');
        return budgetB - budgetA;
      case 'urgent':
        // Sort by urgency: critical > urgent > normal
        const urgencyOrder: Record<string, number> = { 'CRITICAL': 3, 'VERY_URGENT': 3, 'URGENT': 2, 'NORMAL': 1 };
        const urgencyA = urgencyOrder[a.reqUrgency?.toUpperCase() || 'NORMAL'] || 1;
        const urgencyB = urgencyOrder[b.reqUrgency?.toUpperCase() || 'NORMAL'] || 1;
        return urgencyB - urgencyA;
      default:
        return 0;
    }
  });

  return {
    filteredJobs,
  };
}
