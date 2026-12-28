/** Screen state of the request page: search, filters and which popup is open. */
import { useState, useEffect } from 'react';
import { ServiceRequest } from './types';

export function useRequestFilters() {
  const [mounted, setMounted] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<ServiceRequest | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isQuotesOpen, setIsQuotesOpen] = useState(false);
  const [quotesForRequest, setQuotesForRequest] = useState<ServiceRequest | null>(null);
  const [editingRequest, setEditingRequest] = useState<ServiceRequest | null>(null);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [progressRequest, setProgressRequest] = useState<ServiceRequest | null>(null);
  const [notificationToast, setNotificationToast] = useState<{
    isOpen: boolean;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: 'info',
    title: '',
    message: '',
  });

  // Debounce search to avoid firing a query on every keystroke
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(searchQuery), 300);
    return () => clearTimeout(id);
  }, [searchQuery]);

  return {
    statusFilter,
    debouncedSearch,
    sortBy,
    setStatusFilter,
    setQuotesForRequest,
    setIsQuotesOpen,
    isQuotesOpen,
    quotesForRequest,
    isProgressModalOpen,
    progressRequest,
    isModalOpen,
    selectedRequest,
    setNotificationToast,
    setIsEditModalOpen,
    setEditingRequest,
    setMounted,
    setIsModalOpen,
    setProgressRequest,
    setIsProgressModalOpen,
    setSelectedRequest,
    mounted,
    notificationToast,
    searchQuery,
    setSearchQuery,
    setSortBy,
    isEditModalOpen,
    editingRequest,
  };
}
