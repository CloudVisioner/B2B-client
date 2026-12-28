import React, { useState, useEffect } from 'react';
import { useAdminPageGuard } from '@/libs/components/admin/useAdminPageGuard';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { GET_CS_CENTER_CONTENT, GET_SUPPORT_REQUESTS } from '../../apollo/admin/query';
import { CREATE_CS_FAQ, UPDATE_CS_FAQ, DELETE_CS_FAQ, SET_SUPPORT_REQUEST_DONE } from '../../apollo/admin/mutation';
import { NotificationToast } from '../../libs/components/common/NotificationToast';
import { tr } from '../../libs/i18n';
import { faqHandlers, SupportCenterHeader } from '@/libs/components/admin/customer-support/SupportSections';

interface FAQ {
  _id?: string;
  question: string;
  answer: string;
  category: string;
  order: number;
}

type FAQFormFields = Pick<FAQ, 'question' | 'answer' | 'category'>;

function useSupportCenterData({ mounted }: { mounted: boolean }) {
  const { data: csData, loading: csLoading, refetch: refetchCS } = useQuery(GET_CS_CENTER_CONTENT, {
    skip: !mounted || !isLoggedIn(),
    fetchPolicy: 'network-only',
  });

  const { data: supportData, loading: supportLoading, refetch: refetchSupport } = useQuery(GET_SUPPORT_REQUESTS, {
    variables: { page: 1, limit: 50 },
    skip: !mounted || !isLoggedIn(),
    fetchPolicy: 'network-only',
  });
  const supportRequests: any[] = supportData?.getSupportRequests?.list || [];

  const [createFAQ, { loading: creatingFAQ }] = useMutation(CREATE_CS_FAQ);
  const [updateFAQ, { loading: updatingFAQ }] = useMutation(UPDATE_CS_FAQ);
  const [deleteFAQ] = useMutation(DELETE_CS_FAQ);
  const [setRequestDone] = useMutation(SET_SUPPORT_REQUEST_DONE);
  const handleDone = async (requestId: string, done: boolean) => {
    try {
      await setRequestDone({ variables: { requestId, done } });
      await refetchSupport();
    } catch (error: any) {
      alert(tr('Error: {value}', { value: error.message }));
    }
  };

  return { csData, updateFAQ, createFAQ, refetchCS, deleteFAQ, supportLoading, supportRequests, handleDone, creatingFAQ, updatingFAQ, csLoading };
}

function faqDeleteHandler({ deleteFAQ, showToast, refetchCS }: Record<'deleteFAQ' | 'showToast' | 'refetchCS', any>) {
  const handleDeleteFAQ = async (faqId: string) => {
    if (!window.confirm(tr('Are you sure you want to delete this FAQ?'))) return;

    try {
      await deleteFAQ({
        variables: { faqId },
      });
      showToast('success', tr('Success'), tr('FAQ deleted successfully'));
      await refetchCS();
    } catch (error: any) {
      showToast('error', tr('Error'), error.message || tr('Failed to delete FAQ'));
    }
  };

  return { handleDeleteFAQ };
}

function useSortedFaqs({ csData, setFaqs }: Record<'csData' | 'setFaqs', any>) {
  useEffect(() => {
    if (csData?.getCSCenterContent) {
      const content = csData.getCSCenterContent;
      if (content.faqs) {
        setFaqs(
          [...content.faqs].sort((a: FAQ, b: FAQ) => (a.order || 0) - (b.order || 0)),
        );
      }
    }
  }, [csData]);
}

export default function AdminCustomerSupportPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);

  // FAQs State
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [faqForm, setFaqForm] = useState<FAQFormFields>({ question: '', answer: '', category: 'general' });
  const [toast, setToast] = useState({ isOpen: false, type: 'info' as 'success' | 'error' | 'warning' | 'info', title: '', message: '' });

  const { csData, updateFAQ, createFAQ, refetchCS, deleteFAQ, supportLoading, supportRequests, handleDone, creatingFAQ, updatingFAQ, csLoading } = useSupportCenterData({ mounted });

  useAdminPageGuard(router, currentUser, setMounted);

  useSortedFaqs({ csData, setFaqs });

  const { showToast, handleSaveFAQ } = faqHandlers({ setToast, faqForm, editingFaq, updateFAQ, createFAQ, faqs, setEditingFaq, setFaqForm, refetchCS });

  const { handleDeleteFAQ } = faqDeleteHandler({ deleteFAQ, showToast, refetchCS });

  if (!mounted || !isLoggedIn()) {
    return (
      <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden">
        <div className="hidden w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white md:block"></div>
        <div className="flex flex-1 flex-col overflow-hidden">
          <div className="h-16 bg-white border-b"></div>
          <main className="flex-1 overflow-y-auto"></main>
        </div>
      </div>
    );
  }

  const role = getTokenRole();
  if (role && !isAdminPortalRole(role)) {
    return null;
  }

  return (
    <div className="flex h-screen w-full bg-[#F9FAFB] overflow-hidden antialiased" style={{ fontFamily: 'Inter, sans-serif' }}>
      <AdminSidebar />
      <SupportCenterHeader supportLoading={supportLoading} supportRequests={supportRequests} handleDone={handleDone} editingFaq={editingFaq} faqForm={faqForm} setFaqForm={setFaqForm} handleSaveFAQ={handleSaveFAQ} creatingFAQ={creatingFAQ} updatingFAQ={updatingFAQ} setEditingFaq={setEditingFaq} faqs={faqs} csLoading={csLoading} handleDeleteFAQ={handleDeleteFAQ} />

      {/* Toast Notification */}
      <NotificationToast
        isOpen={toast.isOpen}
        onClose={() => setToast({ ...toast, isOpen: false })}
        type={toast.type}
        title={toast.title}
        message={toast.message}
        duration={5000}
      />
    </div>
  );
}
