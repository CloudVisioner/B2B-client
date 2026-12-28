import type { Doc } from '../../libs/graphql/schema.generated';
import { gql } from '@apollo/client';

// ============================================
// PROVIDER QUERIES
// ============================================

/**
 * Get Providers by Category (with filters)
 * Public query - no authentication required
 */
export const GET_PROVIDERS_BY_CATEGORY: Doc<'GET_PROVIDERS_BY_CATEGORY'> = gql`
  query GetProvidersByCategory($input: ProviderCategoryInput!) {
    getProvidersByCategory(input: $input) {
      list {
        _id
        organizationName
        organizationEmail
        organizationCountry
        organizationDescription
        categoryId
        subCategory
        organizationImage
        organizationHourlyRate
        orgAverageRating
        reviewsCount
        budgetRange
        createdAt
        deletedAt
      }
      metaCounter {
        total
      }
    }
  }
`;

/**
 * Get Provider Detail
 * Public query - email/phone only shown if user is logged in (pass auth token)
 */
export const GET_PROVIDER_DETAIL: Doc<'GET_PROVIDER_DETAIL'> = gql`
  query GetProviderDetail($orgId: String!) {
    getProviderDetail(orgId: $orgId) {
      _id
      orgServices { name price unit }
      orgPortfolio { title image }
      orgResponseTimeAvg
      orgReviews { rating comment authorName projectTitle createdAt }
      myComment
      organizationName
      organizationDescription
      organizationImage
      avatar
      organizationEmail
      organizationPhoneNumber
      organizationWebsiteUrl
      organizationCountry
      orgCity
      organizationLocation
      flag
      
      # Rating & Social Proof
      orgAverageRating
      reviewsCount
      canRate
      myRating
      orgTotalLikes
      orgTotalViews
      orgTotalProjects
      isDemo
      
      # Budget & Pricing
      budgetRange
      organizationHourlyRate
      minProjectSize
      
      # Services & Categorization
      categoryId
      subCategory
      serviceTitle
      organizationSpecialties
      industries
      orgSkills
      
      # Additional Profile Info
      bio
      organizationIndustry
      establishmentYear
      organizationTeamSize
      badges
      color
      
      # Social Links
      linkedIn
      twitter
      github
      
      # Owner Information
      orgOwnerUserId
      orgOwnerData {
        _id
        userNick
        userEmail
        userImage
      }
      
      # Metadata
      organizationType
      organizationStatus
      createdAt
      updatedAt
    }
  }
`;



/**
 * Get Providers Sorted
 * Public query - supports sorting by rating, projects, responseTime, startingRate
 */
export const GET_PROVIDERS_SORTED: Doc<'GET_PROVIDERS_SORTED'> = gql`
  query GetProvidersSorted($input: ProviderSortInput!) {
    getProvidersSorted(input: $input) {
      list {
        _id
        organizationName
        organizationEmail
        organizationCountry
        organizationDescription
        categoryId
        subCategory
        organizationImage
        organizationHourlyRate
        orgAverageRating
        reviewsCount
        budgetRange
        isDemo
        createdAt
        deletedAt
      }
      metaCounter {
        total
      }
    }
  }
`;

// ============================================
// QUOTE QUERIES
// ============================================

/**
 * Get Quote by ID (to get requestId from quoteId)
 */
export const GET_QUOTE_BY_ID: Doc<'GET_QUOTE_BY_ID'> = gql`
  query GetQuoteById($quoteId: String!) {
    getQuoteById(quoteId: $quoteId) {
      _id
      quoteServiceReqId
      quoteMessage
      quoteAmount
      quoteStatus
      quoteValidUntil
      createdAt
      quoteServiceReqData {
        _id
        reqTitle
        reqStatus
      }
      quoteProviderOrgData {
        _id
        organizationName
      }
      quoteCreatedByUserData {
        _id
        userNick
        userEmail
      }
    }
  }
`;

/**
 * Get Quotes by Service Request (Buyer/Provider views)
 */
export const GET_QUOTES_BY_REQUEST: Doc<'GET_QUOTES_BY_REQUEST'> = gql`
  query QuotesByRequest($requestId: String!) {
    getQuotesByRequest(requestId: $requestId) {
      _id
      quoteMessage
      quoteAmount
      quoteStatus
      quoteValidUntil
      createdAt
      quoteProviderOrgData {
        _id
        organizationName
      }
      quoteCreatedByUserData {
        _id
        userNick
        userEmail
      }
    }
  }
`;

/**
 * Get Quotes by Provider Organization
 */
export const GET_QUOTES_BY_ORGANIZATION: Doc<'GET_QUOTES_BY_ORGANIZATION'> = gql`
  query QuotesByOrganization($orgId: String!) {
    getQuotesByOrganization(orgId: $orgId) {
      _id
      quoteMessage
      quoteAmount
      quoteStatus
      isHidden
      quoteValidUntil
      createdAt
      updatedAt
      quoteServiceReqData {
        _id
        reqTitle
        reqStatus
        reqCategory
        reqSubCategory
        reqBudgetRange
        reqDeadline
      }
      quoteProviderOrgData {
        _id
        organizationName
      }
    }
  }
`;

// ============================================
// USER PROFILE QUERIES
// ============================================

/**
 * Get My Profile
 * Fetches the current user's profile information
 * Requires authentication - uses authenticated user's ID automatically
 */
export const GET_MY_PROFILE: Doc<'GET_MY_PROFILE'> = gql`
  query GetMyProfile($userId: String!) {
    getUser(userId: $userId) {
      _id
      userNick
      userEmail
      userPhone
      userImage
      userDescription
      createdAt
      updatedAt
    }
  }
`;

/**
 * Current session user (Bearer) — use for PROVIDER/BUYER self profile; no userId variable.
 * Prefer this over getUser(userId) when the schema exposes getMyProfile.
 */
export const GET_MY_PROFILE_SELF: Doc<'GET_MY_PROFILE_SELF'> = gql`
  query GetMyProfileSelf {
    getMyProfile {
      _id
      userNick
      userEmail
      userPhone
      userImage
      userDescription
      userRole
      createdAt
      updatedAt
    }
  }
`;

// ============================================
// BUYER ORGANIZATION QUERIES
// ============================================

/**
 * Get Buyer Organization
 * Fetches the organization details for the logged-in buyer
 * ⚠️ IMPORTANT: Uses NEW field names (organizationName, organizationIndustry, etc.)
 * DO NOT use old field names (orgName, orgIndustry, etc.) - they no longer exist!
 * 
 * Fields Returned:
 * - _id - Organization ID
 * - organizationType - Always "BUYER" (✅ CORRECT - not orgType)
 * - organizationStatus - "ACTIVE" | "INACTIVE" (✅ CORRECT - not orgStatus)
 * - orgOwnerUserId - User ID who owns this organization
 * - organizationName - Company Name (Required)
 * - organizationIndustry - Industry (Required)
 * - organizationCountry - Country / location (Required)
 * - organizationDescription - Description (Required)
 * - organizationImage - Company Logo/Image (Optional)
 * - createdAt - Created timestamp
 * - updatedAt - Updated timestamp
 */
export const GET_BUYER_ORGANIZATION: Doc<'GET_BUYER_ORGANIZATION'> = gql`
  query GetBuyerOrganization {
    getBuyerOrganization {
      _id
      organizationType
      organizationStatus
      orgOwnerUserId
      organizationName
      organizationIndustry
      organizationCountry
      organizationLocation
      organizationDescription
      organizationImage
      createdAt
      updatedAt
    }
  }
`;

/**
 * Get Provider Organization
 * Fetches the provider organization for the logged-in provider
 */
export const GET_PROVIDER_ORGANIZATION: Doc<'GET_PROVIDER_ORGANIZATION'> = gql`
  query GetProviderOrganization {
    getProviderOrganization {
      _id
      organizationType
      organizationStatus
      organizationName
      organizationDescription
      organizationContactEmail
      organizationCountry
      organizationImage
      # Backend Organization type exposes categoryId / subCategory (not organizationCategories)
      categoryId
      subCategory
      orgOwnerUserId
      budgetRange
      organizationHourlyRate
      minProjectSize
      orgAverageRating
      reviewsCount
      totalRatingValue
      createdAt
      updatedAt
    }
  }
`;

// ============================================
// SERVICE REQUEST QUERIES (Buyer)
// ============================================

/**
 * Get Buyer Service Requests (My Requests)
 * Fetches all service requests created by the logged-in buyer
 * Uses backend field names: reqTitle, reqStatus, reqBudgetRange, etc.
 */
export const GET_BUYER_SERVICE_REQUESTS: Doc<'GET_BUYER_SERVICE_REQUESTS'> = gql`
  query GetBuyerServiceRequests($input: BuyerServiceRequestFilterInput) {
    getBuyerServiceRequests(input: $input) {
      list {
        _id
        reqTitle
        reqDescription
        reqStatus
        isHidden
        reqBudgetRange
        reqDeadline
        reqUrgency
        reqTotalQuotes
        reqNewQuotesCount
        reqCategory
        reqSubCategory
        reqSkillsNeeded
        reqBuyerOrgId
        createdAt
        updatedAt
      }
      metaCounter {
        total
        open
        inProgress
        closed
        draft
        completed
        cancelled
      }
    }
  }
`;

/**
 * Get Service Requests (Browse - for Providers to see buyer requests)
 * Fetches all service requests that providers can browse and quote on
 * Filter by status (OPEN, ACTIVE, etc.), category, search keywords
 * Supports pagination
 * Returns buyer organization data
 * 
 * ✅ CORRECT Field Names:
 * - reqBuyerOrgData (not buyerOrg)
 * - reqCreatedByUserData (not createdBy)
 * - organizationType (not orgType)
 * - organizationStatus (not orgStatus)
 */
export const GET_SERVICE_REQUESTS: Doc<'GET_SERVICE_REQUESTS'> = gql`
  query GetServiceRequests($input: ServiceRequestInquiry!) {
    getServiceRequests(input: $input) {
      list {
        _id
        reqTitle
        reqDescription
        reqBuyerOrgId
        reqCategory
        reqSubCategory
        reqBudgetRange
        reqDeadline
        reqUrgency
        reqSkillsNeeded
        reqAttachments
        reqStatus
        reqTotalLikes
        reqTotalViews
        reqTotalQuotes
        reqNewQuotesCount
        reqCreatedByUserId
        createdAt
        updatedAt
        reqBuyerOrgData {
          _id
          organizationName
          organizationIndustry
          organizationCountry
          organizationDescription
          organizationImage
          organizationContactEmail
          organizationType
          organizationStatus
        }
        reqCreatedByUserData {
          _id
          userNick
          userEmail
        }
      }
      metaCounter {
        total
      }
    }
  }
`;

// ============================================
// ORDERS
// ============================================

/** Orders of the logged-in buyer or provider (admin: all). The backend decides who sees what. */
export const GET_MY_ORDERS: Doc<'GET_MY_ORDERS'> = gql`
  query GetMyOrders($input: OrderInquiry!) {
    getMyOrders(input: $input) {
      list {
        _id
        orderStatus
        canRate
        orderAmount
        createdAt
        updatedAt
        orderBuyerOrgData {
          _id
          organizationName
        }
        orderProviderOrgData {
          _id
          organizationName
        }
        orderServiceReqData {
          _id
          reqTitle
          reqStatus
        }
        orderQuoteData {
          _id
          quoteMessage
        }
      }
      metaCounter {
        total
      }
    }
  }
`;

export const DEMO_LOGIN_AVAILABLE: Doc<'DEMO_LOGIN_AVAILABLE'> = gql`
  query DemoLoginAvailable {
    demoLoginAvailable
  }
`;
