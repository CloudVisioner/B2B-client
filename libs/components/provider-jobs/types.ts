export interface ServiceRequest {
  _id: string;
  reqTitle: string;
  reqDescription: string;
  reqStatus: string;
  reqBudgetRange: string;
  reqDeadline?: string;
  reqUrgency?: string;
  reqTotalQuotes?: number;
  reqNewQuotesCount?: number;
  reqTotalLikes?: number;
  reqTotalViews?: number;
  reqCategory?: string;
  reqSubCategory?: string;
  reqSkillsNeeded?: string[];
  reqAttachments?: string[];
  reqBuyerOrgId?: string;
  reqCreatedByUserId?: string;
  createdAt: string;
  updatedAt?: string;
  // ✅ CORRECT field names from backend
  reqBuyerOrgData?: {
    _id: string;
    organizationName?: string;
    organizationIndustry?: string;
    organizationCountry?: string;
    organizationDescription?: string;
    organizationImage?: string;
    organizationContactEmail?: string;
    organizationType?: string;
    organizationStatus?: string;
  };
  reqCreatedByUserData?: {
    _id: string;
    userNick?: string;
    userEmail?: string;
  };
}
