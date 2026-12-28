import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar, useQuery, useMutation } from '@apollo/client';
import { userVar } from '../../apollo/store';
import { isLoggedIn, getTokenRole, isAdminPortalRole } from '../../libs/auth';
import { AdminSidebar } from '../../libs/components/admin/AdminSidebar';
import { AdminHeader } from '../../libs/components/admin/AdminHeader';
import { GET_CS_CENTER_CONTENT, GET_SUPPORT_REQUESTS } from '../../apollo/admin/query';
import { CREATE_CS_FAQ, UPDATE_CS_FAQ, DELETE_CS_FAQ, SET_SUPPORT_REQUEST_DONE } from '../../apollo/admin/mutation';
import { NotificationToast } from '../../libs/components/common/NotificationToast';
import { tr, dateLocale } from '../../libs/i18n';

interface FAQ {
  _id?: string;
  question: string;
  answer: string;
  category: string;
  order: number;
}

type FAQFormFields = Pick<FAQ, 'question' | 'answer' | 'category'>;

type FaqSaveBarProps = Record<'handleSaveFAQ' | 'editingFaq' | 'setEditingFaq' | 'setFaqForm', any>
  & { creatingFAQ: boolean; updatingFAQ: boolean };

function FaqSaveBar({ handleSaveFAQ, creatingFAQ, updatingFAQ, editingFaq, setEditingFaq, setFaqForm }: FaqSaveBarProps) {
  return (
    <div className="flex gap-3">
      <button
        onClick={handleSaveFAQ}
        disabled={creatingFAQ || updatingFAQ}
        className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 transition-colors disabled:opacity-50"
      >
        {creatingFAQ || updatingFAQ ? tr('Saving...') : editingFaq ? tr('Update FAQ') : tr('Create FAQ')}
      </button>
      {editingFaq && (
        <button
          onClick={() => {
            setEditingFaq(null);
            setFaqForm({ question: '', answer: '', category: 'general' });
          }}
          className="px-6 py-3 bg-slate-200 text-slate-700 rounded-lg font-bold hover:bg-slate-300 transition-colors"
        >
          {tr('Cancel')}
        </button>
      )}
    </div>
  );
}

function ContactMessages({ supportLoading, supportRequests, handleDone }: Record<'supportRequests' | 'handleDone', any> & { supportLoading: boolean }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
      <h3 className="text-2xl font-black text-slate-900 mb-1" style={{ fontFamily: 'Inter, sans-serif' }}>
        {tr('Support requests')}
      </h3>
      <p className="text-sm text-slate-500 mb-6">{tr('Messages sent from the contact form on the Support page, newest first.')}</p>
      {supportLoading ? (
        <p className="text-slate-500">{tr('Loading...')}</p>
      ) : supportRequests.length === 0 ? (
        <p className="text-slate-500">{tr('No messages yet.')}</p>
      ) : (
        <div className="space-y-3">
          {supportRequests.map((r) => (
            <div key={r._id} className={`rounded-lg border p-4 ${r.status === 'DONE' ? 'border-slate-200 bg-slate-50' : 'border-indigo-200'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <p className="font-bold text-slate-900">
                  {r.name} <a className="font-medium text-indigo-600" href={`mailto:${r.email}`}>{r.email}</a>
                </p>
                <p className="text-sm text-slate-500">
                  {r.topic} · {new Date(r.createdAt).toLocaleString(dateLocale())}
                </p>
              </div>
              <p className="text-slate-700 whitespace-pre-wrap">{r.message}</p>
              <div className="mt-3 flex items-center justify-end gap-3">
                {r.status === 'DONE' && <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">{tr('Done')}</span>}
                <button type="button" onClick={() => handleDone(r._id, r.status !== 'DONE')} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100">
                  {r.status === 'DONE' ? tr('Reopen') : tr('Mark as done')}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

type AdminCustomerSupportFaqsListProps = Record<'faqs' | 'setEditingFaq' | 'setFaqForm' | 'handleDeleteFAQ', any>
  & { csLoading: boolean };

function AdminCustomerSupportFaqsList({ faqs, csLoading, setEditingFaq, setFaqForm, handleDeleteFAQ }: AdminCustomerSupportFaqsListProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
      <h3 className="text-2xl font-black text-slate-900 mb-6" style={{ fontFamily: 'Inter, sans-serif' }}>{tr('Existing FAQs ({count})', { count: faqs.length })}</h3>
      <div className="space-y-4">
        {csLoading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : faqs.length === 0 ? (
          <p className="text-slate-500 text-center py-8 font-medium">{tr('No FAQs yet. Create your first FAQ above.')}</p>
        ) : (
          faqs.map((faq) => (
            <div key={faq._id} className="border border-slate-200 rounded-lg p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="text-lg font-black text-slate-900 mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>
                    {faq.question}
                  </h4>
                  <p className="text-slate-600 font-medium leading-relaxed" style={{ fontFamily: 'Inter, sans-serif' }}>
                    {faq.answer}
                  </p>
                  <div className="flex items-center gap-4 mt-3">
                    <span className="text-xs font-bold text-slate-400 uppercase">{faq.category}</span>
                  </div>
                </div>
                <div className="flex gap-2 ml-4">
                  <button
                    onClick={() => {
                      setEditingFaq(faq);
                      setFaqForm({ question: faq.question, answer: faq.answer, category: faq.category });
                    }}
                    className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg font-bold hover:bg-indigo-100 transition-colors text-sm"
                  >
                    {tr('Edit')}
                  </button>
                  <button
                    onClick={() => faq._id && handleDeleteFAQ(faq._id)}
                    className="px-4 py-2 bg-red-50 text-red-600 rounded-lg font-bold hover:bg-red-100 transition-colors text-sm"
                  >
                    {tr('Delete')}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

type AdminCustomerSupportFaqFormProps = Record<'editingFaq' | 'faqForm' | 'setFaqForm' | 'handleSaveFAQ' | 'setEditingFaq', any>
  & { creatingFAQ: boolean; updatingFAQ: boolean };

function AdminCustomerSupportFaqForm({ editingFaq, faqForm, setFaqForm, handleSaveFAQ, creatingFAQ, updatingFAQ, setEditingFaq }: AdminCustomerSupportFaqFormProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-8 shadow-sm">
      <h3 className="text-2xl font-black text-slate-900 mb-6" style={{ fontFamily: 'Inter, sans-serif' }}>
        {editingFaq ? tr('Edit FAQ') : tr('Create New FAQ')}
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">{tr('Question')}</label>
          <input
            type="text"
            value={faqForm.question}
            onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-medium"
            placeholder={tr('How do I create a service request?')}
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">{tr('Answer')}</label>
          <textarea
            value={faqForm.answer}
            onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
            rows={4}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-medium"
            placeholder={tr('Navigate to your dashboard and click \'Post a Job\'...')}
          />
        </div>
        <div>
          <label className="block text-sm font-bold text-slate-700 mb-2">{tr('Category')}</label>
          <select
            value={faqForm.category}
            onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
            className="w-full px-4 py-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 font-medium"
          >
            <option value="general">{tr('General')}</option>
            <option value="getting-started">{tr('Getting Started')}</option>
            <option value="service-requests">{tr('Service Requests')}</option>
            <option value="quotes">{tr('Quotes & Orders')}</option>
            <option value="payments">{tr('Payments')}</option>
            <option value="account">{tr('Account')}</option>
          </select>
        </div>
        <FaqSaveBar handleSaveFAQ={handleSaveFAQ} creatingFAQ={creatingFAQ} updatingFAQ={updatingFAQ} editingFaq={editingFaq} setEditingFaq={setEditingFaq} setFaqForm={setFaqForm} />
      </div>
    </div>
  );
}

type FaqHandlersArgs = Record<'setToast' | 'faqForm' | 'editingFaq' | 'updateFAQ' | 'createFAQ' | 'faqs' | 'setEditingFaq' | 'setFaqForm' | 'refetchCS', any>;

function faqHandlers({ setToast, faqForm, editingFaq, updateFAQ, createFAQ, faqs, setEditingFaq, setFaqForm, refetchCS }: FaqHandlersArgs) {
  const showToast = (type: 'success' | 'error' | 'warning' | 'info', title: string, message: string) => {
    setToast({ isOpen: true, type, title, message });
  };

  const handleSaveFAQ = async () => {
    if (!faqForm.question.trim() || !faqForm.answer.trim()) {
      showToast('warning', tr('Validation Error'), tr('Please fill in both question and answer'));
      return;
    }

    try {
      if (editingFaq?._id) {
        await updateFAQ({
          variables: {
            input: {
              faqId: editingFaq._id,
              question: faqForm.question,
              answer: faqForm.answer,
              category: faqForm.category,
              order: Math.max(0, editingFaq.order ?? 0),
            },
          },
        });
        showToast('success', tr('Success'), tr('FAQ updated successfully'));
      } else {
        await createFAQ({
          variables: {
            input: {
              question: faqForm.question,
              answer: faqForm.answer,
              category: faqForm.category,
              order: faqs.length,
            },
          },
        });
        showToast('success', tr('Success'), tr('FAQ created successfully'));
      }
      setEditingFaq(null);
      setFaqForm({ question: '', answer: '', category: 'general' });
      await refetchCS();
    } catch (error: any) {
      showToast('error', tr('Error'), error.message || tr('Failed to save FAQ'));
    }
  };

  return { showToast, handleSaveFAQ };
}

type SupportCenterHeaderProps = Pick<ReturnType<typeof faqHandlers>, 'handleSaveFAQ'>
  & Record<'supportRequests' | 'handleDone' | 'editingFaq' | 'faqForm' | 'setFaqForm' | 'setEditingFaq' | 'faqs' | 'handleDeleteFAQ', any>
  & { supportLoading: boolean; creatingFAQ: boolean; updatingFAQ: boolean; csLoading: boolean };

function SupportCenterHeader({ supportLoading, supportRequests, handleDone, editingFaq, faqForm, setFaqForm, handleSaveFAQ, creatingFAQ, updatingFAQ, setEditingFaq, faqs, csLoading, handleDeleteFAQ }: SupportCenterHeaderProps) {
  return (
    <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
      <AdminHeader title={tr('Customer Support Center')} subtitle={tr('Manage FAQs')} />
      <main className="flex-1 overflow-y-auto bg-[#F9FAFB]">
        <div className="max-w-7xl mx-auto px-4 py-6 md:px-8 md:py-10">
          <div className="space-y-6">
            {/* Messages from the public contact form */}
            <ContactMessages supportLoading={supportLoading} supportRequests={supportRequests} handleDone={handleDone} />

            {/* FAQ Form */}
            <AdminCustomerSupportFaqForm editingFaq={editingFaq} faqForm={faqForm} setFaqForm={setFaqForm} handleSaveFAQ={handleSaveFAQ} creatingFAQ={creatingFAQ} updatingFAQ={updatingFAQ} setEditingFaq={setEditingFaq} />

            {/* FAQs List */}
            <AdminCustomerSupportFaqsList faqs={faqs} csLoading={csLoading} setEditingFaq={setEditingFaq} setFaqForm={setFaqForm} handleDeleteFAQ={handleDeleteFAQ} />
          </div>
        </div>
      </main>
    </div>
  );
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

  useEffect(() => {
    setMounted(true);
    if (!isLoggedIn()) {
      router.push('/admin/login');
      return;
    }
    const role = getTokenRole();
    if (role && !isAdminPortalRole(role)) {
      router.push(role === 'PROVIDER' ? '/provider/dashboard' : '/dashboard');
    }
  }, [router, currentUser]);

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

  const { showToast, handleSaveFAQ } = faqHandlers({ setToast, faqForm, editingFaq, updateFAQ, createFAQ, faqs, setEditingFaq, setFaqForm, refetchCS });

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
