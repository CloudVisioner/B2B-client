import type { Doc } from '../../libs/graphql/schema.generated';
import { gql } from '@apollo/client';

// ============================================
// AUTHENTICATION (unauthenticated entry points — Nestar AdminLoginInput / AdminSignupInput)
// ============================================

export const ADMIN_LOGIN: Doc<'ADMIN_LOGIN'> = gql`
  mutation AdminLogin($input: AdminLoginInput!) {
    adminLogin(input: $input) {
      token
      user {
        _id
        userNick
        userEmail
        role
        status
        createdAt
      }
    }
  }
`;

export const ADMIN_SIGNUP: Doc<'ADMIN_SIGNUP'> = gql`
  mutation AdminSignup($input: AdminSignupInput!) {
    adminSignup(input: $input) {
      token
      user {
        _id
        userNick
        userEmail
        role
        status
        createdAt
      }
    }
  }
`;

// ============================================
// USER MANAGEMENT
// ============================================

export const GET_ALL_USERS: Doc<'GET_ALL_USERS'> = gql`
  query GetAllUsers($input: GetAllUsersInput!) {
    getAllUsers(input: $input) {
      list {
        _id
        userNick
        userEmail
        userPhone
        userDescription
        userRole
        userStatus
        userImage
        organizationName
        isDemo
        createdAt
        updatedAt
      }
      metaCounter {
        total
      }
    }
  }
`;

// ============================================
// ORGANIZATION MANAGEMENT
// ============================================

export const GET_ALL_ORGANIZATIONS: Doc<'GET_ALL_ORGANIZATIONS'> = gql`
  query GetAllOrganizations($input: GetAllOrganizationsInput!) {
    getAllOrganizations(input: $input) {
      list {
        _id
        organizationName
        organizationType
        organizationStatus
        organizationCountry
        organizationIndustry
        organizationDescription
        organizationImage
        organizationWebsite
        isDemo
        createdAt
        updatedAt
        memberCount
        requestCount
        quoteCount
        orderCount
      }
      metaCounter {
        total
      }
    }
  }
`;

// ============================================
// SERVICE REQUEST MANAGEMENT
// ============================================

export const GET_ALL_SERVICE_REQUESTS: Doc<'GET_ALL_SERVICE_REQUESTS'> = gql`
  query GetAllServiceRequests($input: GetAllServiceRequestsInput!) {
    getAllServiceRequests(input: $input) {
      list {
        _id
        reqTitle
        reqDescription
        reqStatus
        reqBuyerOrgId
        reqTotalQuotes
        reqNewQuotesCount
        reqDeadline
        isHidden
        isDemo
        createdAt
        updatedAt
        reqBuyerOrgData {
          _id
          organizationName
          organizationImage
        }
      }
      metaCounter {
        total
      }
    }
  }
`;

// ============================================
// QUOTE MANAGEMENT
// ============================================

export const GET_ALL_QUOTES: Doc<'GET_ALL_QUOTES'> = gql`
  query GetAllQuotes($input: GetAllQuotesInput!) {
    getAllQuotes(input: $input) {
      list {
        _id
        quoteServiceReqId
        quoteProviderOrgId
        quoteProviderOrgData {
          _id
          organizationName
          organizationImage
        }
        quoteAmount
        quoteMessage
        quoteStatus
        isHidden
        isDemo
        createdAt
        updatedAt
      }
      metaCounter {
        total
      }
    }
  }
`;

// ============================================
// ORDER MANAGEMENT
// ============================================

export const GET_ALL_ORDERS: Doc<'GET_ALL_ORDERS'> = gql`
  query GetAllOrders($input: GetAllOrdersInput!) {
    getAllOrders(input: $input) {
      list {
        _id
        orderQuoteId
        orderBuyerOrgId
        orderProviderOrgId
        orderBuyerOrgData {
          _id
          organizationName
        }
        orderProviderOrgData {
          _id
          organizationName
        }
        orderAmount
        orderStatus
        adminNotes
        isDemo
        createdAt
        updatedAt
      }
      metaCounter {
        total
      }
    }
  }
`;

// ============================================
// CUSTOMER SUPPORT CENTER MANAGEMENT
// ============================================

export const GET_CS_CENTER_CONTENT: Doc<'GET_CS_CENTER_CONTENT'> = gql`
  query GetCSCenterContent {
    getCSCenterContent {
      _id
      heroTitle
      heroDescription
      heroImage
      quickAccessCards {
        title
        description
        icon
        link
        color
      }
      contactMethods {
        type
        label
        value
        availability
        icon
      }
      faqs {
        _id
        question
        answer
        category
        order
        createdAt
        updatedAt
      }
      updatedAt
      updatedBy
    }
  }
`;

// ============================================
// ARTICLE MANAGEMENT
// ============================================

export const GET_ALL_ARTICLES: Doc<'GET_ALL_ARTICLES'> = gql`
  query GetAllArticles($input: GetAllArticlesInput!) {
    getAllArticles(input: $input) {
      list {
        _id
        title
        slug
        shortDescription
        body
        thumbnail
        articleCoverImage
        tags
        status
        publishedAt
        createdAt
        updatedAt
        createdBy
        updatedBy
      }
      metaCounter {
        total
      }
    }
  }
`;

export const GET_PUBLISHED_ARTICLES: Doc<'GET_PUBLISHED_ARTICLES'> = gql`
  query GetPublishedArticles($input: GetAllArticlesInput!) {
    getPublishedArticles(input: $input) {
      list {
        _id
        title
        slug
        shortDescription
        body
        thumbnail
        articleCoverImage
        tags
        status
        publishedAt
        createdAt
        updatedAt
      }
      metaCounter {
        total
      }
    }
  }
`;

export const GET_ARTICLE_BY_SLUG: Doc<'GET_ARTICLE_BY_SLUG'> = gql`
  query GetArticleBySlug($slug: String!) {
    getArticleBySlug(slug: $slug) {
      _id
      title
      slug
      shortDescription
      body
      thumbnail
      articleCoverImage
      tags
      status
      publishedAt
      createdAt
      updatedAt
    }
  }
`;

// ============================================
// AUDIT LOGS
// ============================================

export const GET_AUDIT_LOGS: Doc<'GET_AUDIT_LOGS'> = gql`
  query GetAuditLogs($input: GetAuditLogsInput!) {
    getAuditLogs(input: $input) {
      list {
        _id
        timestamp
        adminUserId
        adminUser {
          _id
          userNick
          userEmail
        }
        action
        targetType
        targetId
        targetName
        details
      }
      metaCounter {
        total
      }
    }
  }
`;

// ============================================
// DASHBOARD STATISTICS
// ============================================

export const GET_DASHBOARD_STATISTICS: Doc<'GET_DASHBOARD_STATISTICS'> = gql`
  query GetDashboardStatistics {
    getDashboardStatistics {
      buyers
      providers
      newUsersWeek
      requestsTotal
      requestsWeek
      ordersTotal
      ordersWeek
      openMessages
      activeDemos
      recentServiceRequests {
        _id
        reqTitle
        reqStatus
        createdAt
        reqBuyerOrgData {
          organizationName
        }
      }
      recentOrders {
        _id
        orderAmount
        orderStatus
        createdAt
        orderBuyerOrgData {
          organizationName
        }
        orderProviderOrgData {
          organizationName
        }
      }
    }
  }
`;

/** Admin: messages sent from the public contact form */
export const GET_SUPPORT_REQUESTS: Doc<'GET_SUPPORT_REQUESTS'> = gql`
  query GetSupportRequests($page: Int, $limit: Int) {
    getSupportRequests(page: $page, limit: $limit) {
      list {
        _id
        name
        email
        topic
        message
        status
        createdAt
      }
      metaCounter {
        total
      }
    }
  }
`;

export const GET_ALL_REVIEWS: Doc<'GET_ALL_REVIEWS'> = gql`
  query GetAllReviews($input: GetAllReviewsInput!) {
    getAllReviews(input: $input) {
      list {
        _id
        rating
        comment
        organizationName
        authorNick
        isHidden
        isDemo
        createdAt
      }
      metaCounter {
        total
      }
    }
  }
`;
