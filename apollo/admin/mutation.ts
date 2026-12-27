import type { Doc } from '../../libs/graphql/schema.generated';
import { gql } from '@apollo/client';

// ============================================
// USER MANAGEMENT MUTATIONS
// ============================================

export const SUSPEND_USER: Doc<'SUSPEND_USER'> = gql`
  mutation SuspendUser($userId: String!) {
    suspendUser(userId: $userId) {
      _id
      userStatus
    }
  }
`;

export const ACTIVATE_USER: Doc<'ACTIVATE_USER'> = gql`
  mutation ActivateUser($userId: String!) {
    activateUser(userId: $userId) {
      _id
      userStatus
    }
  }
`;

export const SUSPEND_ORGANIZATION: Doc<'SUSPEND_ORGANIZATION'> = gql`
  mutation SuspendOrganization($organizationId: String!) {
    suspendOrganization(organizationId: $organizationId) {
      _id
      organizationStatus
    }
  }
`;

// ============================================
// SERVICE REQUEST MANAGEMENT MUTATIONS
// ============================================

export const CLOSE_SERVICE_REQUEST: Doc<'CLOSE_SERVICE_REQUEST'> = gql`
  mutation CloseServiceRequest($requestId: String!) {
    closeServiceRequest(requestId: $requestId) {
      _id
      reqStatus
    }
  }
`;

// ============================================
// ORDER MANAGEMENT MUTATIONS
// ============================================

export const CHANGE_ORDER_STATUS: Doc<'CHANGE_ORDER_STATUS'> = gql`
  mutation ChangeOrderStatus($input: ChangeOrderStatusInput!) {
    changeOrderStatus(input: $input) {
      _id
      orderStatus
      adminNotes
    }
  }
`;

export const ADD_ORDER_ADMIN_NOTES: Doc<'ADD_ORDER_ADMIN_NOTES'> = gql`
  mutation AddOrderAdminNotes($input: AddOrderAdminNotesInput!) {
    addOrderAdminNotes(input: $input) {
      _id
      adminNotes
    }
  }
`;

// ============================================
// ARTICLE MANAGEMENT MUTATIONS
// ============================================

export const CREATE_ARTICLE: Doc<'CREATE_ARTICLE'> = gql`
  mutation CreateArticle($input: CreateArticleInput!) {
    createArticle(input: $input) {
      _id
      title
      slug
      thumbnail
      articleCoverImage
      status
      createdAt
    }
  }
`;

export const UPDATE_ARTICLE: Doc<'UPDATE_ARTICLE'> = gql`
  mutation UpdateArticle($input: UpdateArticleInput!) {
    updateArticle(input: $input) {
      _id
      title
      slug
      thumbnail
      articleCoverImage
      status
      updatedAt
    }
  }
`;

export const PUBLISH_ARTICLE: Doc<'PUBLISH_ARTICLE'> = gql`
  mutation PublishArticle($articleId: String!) {
    publishArticle(articleId: $articleId) {
      _id
      status
      publishedAt
    }
  }
`;

export const UNPUBLISH_ARTICLE: Doc<'UNPUBLISH_ARTICLE'> = gql`
  mutation UnpublishArticle($articleId: String!) {
    unpublishArticle(articleId: $articleId) {
      _id
      status
    }
  }
`;

export const DELETE_ARTICLE: Doc<'DELETE_ARTICLE'> = gql`
  mutation DeleteArticle($articleId: String!) {
    deleteArticle(articleId: $articleId) {
      success
    }
  }
`;

export const CREATE_CS_FAQ: Doc<'CREATE_CS_FAQ'> = gql`
  mutation CreateCSFAQ($input: CreateCSFAQInput!) {
    createCSFAQ(input: $input) {
      _id
      question
      answer
      category
      order
      createdAt
    }
  }
`;

export const UPDATE_CS_FAQ: Doc<'UPDATE_CS_FAQ'> = gql`
  mutation UpdateCSFAQ($input: UpdateCSFAQInput!) {
    updateCSFAQ(input: $input) {
      _id
      question
      answer
      category
      order
      updatedAt
    }
  }
`;

export const DELETE_CS_FAQ: Doc<'DELETE_CS_FAQ'> = gql`
  mutation DeleteCSFAQ($faqId: String!) {
    deleteCSFAQ(faqId: $faqId) {
      _id
    }
  }
`;

export const SET_USER_ADMIN: Doc<'SET_USER_ADMIN'> = gql`
  mutation SetUserAdmin($userId: String!, $makeAdmin: Boolean!) {
    setUserAdmin(userId: $userId, makeAdmin: $makeAdmin) {
      _id
      userRole
    }
  }
`;

export const ACTIVATE_ORGANIZATION: Doc<'ACTIVATE_ORGANIZATION'> = gql`
  mutation ActivateOrganization($organizationId: String!) {
    activateOrganization(organizationId: $organizationId) {
      _id
      organizationStatus
    }
  }
`;

export const SET_CONTENT_HIDDEN: Doc<'SET_CONTENT_HIDDEN'> = gql`
  mutation SetContentHidden($type: HideableContent!, $id: String!, $hidden: Boolean!) {
    setContentHidden(type: $type, id: $id, hidden: $hidden) {
      success
    }
  }
`;

export const SET_SUPPORT_REQUEST_DONE: Doc<'SET_SUPPORT_REQUEST_DONE'> = gql`
  mutation SetSupportRequestDone($requestId: String!, $done: Boolean!) {
    setSupportRequestDone(requestId: $requestId, done: $done) {
      _id
      status
    }
  }
`;
