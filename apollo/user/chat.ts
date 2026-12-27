import type { Doc } from '../../libs/graphql/schema.generated';
import { gql } from '@apollo/client';

export const GET_CHAT_THREADS: Doc<'GET_CHAT_THREADS'> = gql`
  query ChatThreads {
    getChatThreads {
      quoteId
      title
      otherName
      lastText
      lastAt
      unread
    }
  }
`;

export const GET_CHAT_CONVERSATION: Doc<'GET_CHAT_CONVERSATION'> = gql`
  query ChatConversation($quoteId: String!) {
    getChatConversation(quoteId: $quoteId) {
      quoteId
      title
      otherName
      canSend
      messages {
        _id
        text
        mine
        createdAt
      }
    }
  }
`;

export const GET_UNREAD_CHAT_COUNT: Doc<'GET_UNREAD_CHAT_COUNT'> = gql`
  query UnreadChatCount {
    getUnreadChatCount
  }
`;

export const SEND_CHAT_MESSAGE: Doc<'SEND_CHAT_MESSAGE'> = gql`
  mutation SendChatMessage($input: ChatSendInput!) {
    sendChatMessage(input: $input) {
      _id
      text
      mine
      createdAt
    }
  }
`;

export const MARK_CHAT_READ: Doc<'MARK_CHAT_READ'> = gql`
  mutation MarkChatRead($quoteId: String!) {
    markChatRead(quoteId: $quoteId)
  }
`;

/** Query names to refresh when something changes in any chat. */
export const CHAT_QUERIES = ['ChatThreads', 'ChatConversation', 'UnreadChatCount'];
