import { useState } from 'react';
import { ServiceRequest } from '../types';

export function useJobBoardState() {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'budget' | 'urgent'>('newest');
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [quoteTarget, setQuoteTarget] = useState<ServiceRequest | null>(null);
  const [isQuotesViewOpen, setIsQuotesViewOpen] = useState(false);
  const [quotesTarget, setQuotesTarget] = useState<ServiceRequest | null>(null);
  const [editingQuote, setEditingQuote] = useState<any | null>(null);
  const [quoteAmount, setQuoteAmount] = useState<number | null>(null);
  const [quoteMessage, setQuoteMessage] = useState<string>('');
  const [quoteValidUntil, setQuoteValidUntil] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const cardsPerPage = 4;

  return {
    sortBy,
    mounted,
    selectedCategory,
    setIsQuoteOpen,
    setQuoteTarget,
    setQuoteAmount,
    setQuoteMessage,
    setQuoteValidUntil,
    quotesTarget,
    quoteTarget,
    isQuotesViewOpen,
    isQuoteOpen,
    setMounted,
    setQuotesTarget,
    setIsQuotesViewOpen,
    cardsPerPage,
    currentPage,
    setCurrentPage,
    searchQuery,
    selectedSubcategory,
    setSearchQuery,
    setSelectedCategory,
    setSelectedSubcategory,
    setSortBy,
    setEditingQuote,
    editingQuote,
    quoteAmount,
    quoteMessage,
    quoteValidUntil,
  };
}
