

import { deadlineBounds, deadlineError } from '../libs/utils/deadline';
import { categoryCode, subCategoryCode } from '../libs/categories';
import React, { useState, useEffect, useRef } from 'react';
import { showToast, toastError } from '../libs/utils/toast';
import { useRouter } from 'next/router';
import { useReactiveVar, useMutation, useQuery } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn, getTokenRole } from '../libs/auth';
import { getHeaders } from '../apollo/utils';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { CREATE_SERVICE_REQUEST, AI_FILL_JOB_FORM } from '../apollo/user/mutation';
import { AiAssistBox, AiProviders, AiResult } from '../libs/components/post-job/AiAssistBox';
import { AiForBuyersModal, AI_LOGIN_PATH } from '../libs/components/common/AiLink';
import { GET_BUYER_ORGANIZATION } from '../apollo/user/query';
import { GRAPHQL_URL } from '@/config/urls';
import { tr, dateLocale, currency, msg } from '../libs/i18n';
import { codeLabel } from '../libs/i18n/labels';

interface CategoryData {
  icon: string;
  color: string;
  subcategories: string[];
  skills: string[];
}

const CATEGORY_MAP: Record<string, CategoryData> = {
  'IT & Software': {
    icon: 'code',
    color: 'indigo',
    subcategories: [
      msg('Web & App Development'),
      msg('Data & AI'),
      msg('Software Testing & QA'),
      msg('Infrastructure & Cloud'),
    ],
    skills: ['React', 'Python', 'Node.js', 'AWS', 'TypeScript', 'Docker', 'SQL', 'REST API'],
  },
  'Business Services': {
    icon: 'business_center',
    color: 'indigo',
    subcategories: [
      msg('Admin & Virtual Support'),
      msg('Financial & Legal'),
      msg('Strategy & Consulting'),
      'HR & Operations',
    ],
    skills: [msg('Business Analysis'), msg('Financial Modeling'), msg('Strategic Planning'), msg('Budgeting'), msg('Compliance'), msg('Project Management'), msg('Market Research'), msg('Contract Drafting')],
  },
  'Marketing & Sales': {
    icon: 'campaign',
    color: 'indigo',
    subcategories: [
      msg('Digital Marketing'),
      msg('Social Media Management'),
      msg('Content & Copywriting'),
      msg('Sales & Lead Generation'),
    ],
    skills: ['SEO', 'Google Ads', msg('Content Strategy'), msg('Copywriting'), msg('Social Media'), msg('Email Marketing'), 'Google Analytics', msg('Lead Generation')],
  },
  'Design & Creative': {
    icon: 'palette',
    color: 'indigo',
    subcategories: [
      msg('Visual Identity & Branding'),
      'UI/UX & Web Design',
      msg('Motion & Video'),
      msg('Illustration & Print'),
    ],
    skills: ['Figma', 'Photoshop', 'Illustrator', 'UI/UX Design', msg('Prototyping'), msg('Logo Design'), 'After Effects', msg('Brand Guidelines')],
  },
};

const CATEGORY_NAMES = Object.keys(CATEGORY_MAP);

/** Backend codes in the SAME order as CATEGORY_MAP and its subcategory lists (used to show what the AI returned). */
const CATEGORY_CODES = ['IT_AND_SOFTWARE', 'BUSINESS_SERVICES', 'MARKETING_AND_SALES', 'DESIGN_AND_CREATIVE'];
const SUBCATEGORY_CODES: string[][] = [
  ['WEB_APP_DEVELOPMENT', 'DATA_AND_AI', 'SOFTWARE_TESTING_AND_QA', 'INFRASTRUCTURE_AND_CLOUD'],
  ['ADMIN_AND_VIRTUAL_SUPPORT', 'FINANCIAL_AND_LEGAL', 'STRATEGY_AND_CONSULTING', 'HR_AND_OPERATIONS'],
  ['DIGITAL_MARKETING', 'SOCIAL_MEDIA_MANAGEMENT', 'CONTENT_AND_COPYWRITING', 'SALES_AND_LEAD_GEN'],
  ['VISUAL_IDENTITY_AND_BRANDING', 'UI_UX_AND_WEB_DESIGN', 'MOTION_AND_VIDEO', 'ILLUSTRATION_AND_PRINT'],
];

/** Messages written for people (from our backend). Anything else becomes the plain "AI is busy" text. */
const AI_BUSY_TEXT = msg('AI is busy, please fill the form yourself.');
const aiErrorText = (error: any): string => {
  const msg: string = error?.graphQLErrors?.[0]?.message || '';
  const code: string = error?.graphQLErrors?.[0]?.extensions?.errorCode || '';
  return /^(AI_|TEXT_|DEMO_)/.test(code) ? msg : tr(AI_BUSY_TEXT);
};

/* ═══════════════════════════════════════════════════════════
   Form state
   ═══════════════════════════════════════════════════════════ */
interface FormData {
  title: string;
  category: string;
  subcategory: string;
  budgetRange: string;
  deadline: string;
  description: string;
  skills: string[];
  urgency: 'normal' | 'urgent' | 'critical';
}

const INITIAL: FormData = {
  title: '',
  category: '',
  subcategory: '',
  budgetRange: '',
  deadline: '',
  description: '',
  skills: [],
  urgency: 'normal',
};

/* ═══════════════════════════════════════════════════════════
   Preview Card
   ═══════════════════════════════════════════════════════════ */
function PreviewCard({ form, userOrganization }: { form: FormData; userOrganization?: { _id?: string; organizationName?: string; organizationImage?: string } | null }) {
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Helper function to convert relative image paths to full URLs
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return '';
    // If it's already a full URL (starts with http:// or https://), return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    // If it's a relative path, prepend the base URL
    const apiUrl = GRAPHQL_URL;
    const baseUrl = apiUrl.replace('/graphql', '');
    // Remove leading slash from imagePath if present to avoid double slashes
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${baseUrl}/${cleanPath}`;
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden min-w-0">
      <div className="px-6 py-4 bg-slate-50 border-b border-slate-100">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{tr('Live Preview')}</p>
      </div>
      <div className="p-6 space-y-4 overflow-hidden">
        {/* Org badge */}
        {userOrganization && (
          <div className="flex items-center gap-2">
            {userOrganization.organizationImage ? (
              <div className="h-6 w-6 overflow-hidden rounded bg-indigo-100">
                <img
                  src={getImageUrl(userOrganization.organizationImage)}
                  alt={userOrganization.organizationName || tr('Organization')}
                  className="block h-full w-full min-h-0 object-cover object-center"
                />
              </div>
            ) : (
              <div className="w-6 h-6 rounded bg-indigo-100 flex items-center justify-center">
                <span className="text-[9px] font-bold text-indigo-700">
                  {getInitials(userOrganization.organizationName || msg('Organization'))}
                </span>
              </div>
            )}
            <span className="text-xs font-semibold text-slate-500">{userOrganization.organizationName || tr('Organization')}</span>
          </div>
        )}

        <h3 className="text-lg font-bold text-slate-900 leading-tight">
          {form.title || <span className="text-slate-300 italic">{tr('Untitled Request')}</span>}
        </h3>

        <div className="flex flex-wrap gap-2">
          {form.category && (
            <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-100">
              {tr(form.category)}
            </span>
          )}
          {form.subcategory && (
            <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
              {tr(form.subcategory)}
            </span>
          )}
          <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${
            form.urgency === 'critical' ? 'bg-red-50 text-red-700 border border-red-100'
              : form.urgency === 'urgent' ? 'bg-amber-50 text-amber-700 border border-amber-100'
              : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
          }`}>
            {codeLabel('urgency', form.urgency)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-400 text-lg">payments</span>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Budget')}</p>
              <p className="text-sm font-bold text-slate-700">
                {form.budgetRange
                  ? `${currency()}${Number(form.budgetRange).toLocaleString()}`
                  : <span className="text-slate-300">{tr('Not set')}</span>}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-slate-400 text-lg">calendar_month</span>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Deadline')}</p>
              <p className="text-sm font-bold text-slate-700">
                {form.deadline
                  ? new Date(form.deadline).toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric', year: 'numeric' })
                  : <span className="text-slate-300">{tr('Not set')}</span>}
              </p>
            </div>
          </div>
        </div>

        {form.description && (
          <p className="text-sm text-slate-600 leading-relaxed break-words whitespace-pre-wrap overflow-hidden">{form.description}</p>
        )}

        {form.skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {form.skills.map((s) => (
              <span key={s} className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs font-medium rounded">
                {s}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   Post Job Page
   ═══════════════════════════════════════════════════════════ */
export default function PostJobPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState<FormData>(INITIAL);
  const [skillInput, setSkillInput] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper function to convert relative image paths to full URLs
  const getImageUrl = (imagePath: string | null | undefined): string => {
    if (!imagePath) return '';
    // If it's already a full URL (starts with http:// or https://), return as is
    if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
      return imagePath;
    }
    // If it's a relative path, prepend the base URL
    const apiUrl = GRAPHQL_URL;
    const baseUrl = apiUrl.replace('/graphql', '');
    // Remove leading slash from imagePath if present to avoid double slashes
    const cleanPath = imagePath.startsWith('/') ? imagePath.slice(1) : imagePath;
    return `${baseUrl}/${cleanPath}`;
  };

  // Fetch organization data from backend
  const { data: orgData, loading: orgLoading } = useQuery(GET_BUYER_ORGANIZATION, {
    skip: !isLoggedIn() || getTokenRole() === 'PROVIDER',
    fetchPolicy: 'network-only',
    errorPolicy: 'all',
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
  });

  const userOrganization = orgData?.getBuyerOrganization;
  const organizationId = userOrganization?._id;

  // ── AI assistant (suggests only; the buyer clicks Post) ──
  const [aiText, setAiText] = useState('');
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [aiFilled, setAiFilled] = useState<Set<keyof FormData>>(new Set());
  /** The form as it was before the AI filled it, for Undo. */
  const beforeAi = useRef<FormData | null>(null);
  const formRef = useRef(form);
  formRef.current = form;
  const fillTimers = useRef<number[]>([]);
  const stopFilling = () => {
    fillTimers.current.forEach((t) => window.clearTimeout(t));
    fillTimers.current = [];
  };
  useEffect(() => stopFilling, []);
  const [aiFillForm, { loading: aiLoading }] = useMutation(AI_FILL_JOB_FORM, {
    context: { headers: isLoggedIn() ? getHeaders() : {} },
  });

  const [createServiceRequest] = useMutation(CREATE_SERVICE_REQUEST, {
    context: {
      headers: isLoggedIn() ? getHeaders() : {},
    },
    onCompleted: (data) => {
      setIsSubmitting(false);
      router.push('/service-requests');
    },
    onError: (error) => {
      setIsSubmitting(false);
      toastError(error, tr('We could not post your job. Please try again.'));
    },
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Only check authentication after component is mounted and router is ready
    if (!mounted || !router.isReady) return;
    
    // Check both token and userVar to ensure user is authenticated
    // This prevents false negatives during page reload
    const hasToken = isLoggedIn();
    const hasUser = currentUser?._id;
    
    // If neither token nor user exists, redirect to login
    if (!hasToken && !hasUser) {
      router.push(router.query.ai ? AI_LOGIN_PATH : '/login');
    } else if (getTokenRole() === 'PROVIDER' && !router.query.ai) {
      router.replace('/provider/jobs'); // only buyers post requests
    }
  }, [mounted, router, router.isReady, currentUser]);

  if (!mounted || !router.isReady) {
    return (
      <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
        <div className="w-64 flex-shrink-0 h-full border-r border-slate-200 bg-white" />
        <div className="flex flex-1 flex-col overflow-hidden"><main className="flex-1 overflow-y-auto" /></div>
      </div>
    );
  }
  
  // Only buyers post requests. A provider who came for the AI assistant is told so, not silently moved.
  if (router.query.ai && getTokenRole() === 'PROVIDER') {
    return <AiForBuyersModal onClose={() => router.replace('/provider/dashboard')} />;
  }

  // Final check after everything is ready
  const hasToken = isLoggedIn();
  const hasUser = currentUser?._id;
  if (!hasToken && !hasUser) {
    return null;
  }

  const clearHighlight = (key: keyof FormData) =>
    setAiFilled((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      return next;
    });

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    clearHighlight(key);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  /** Highlight style for a field the AI filled. It disappears when the buyer edits that field. */
  const hl = (key: keyof FormData) =>
    aiFilled.has(key) ? 'ai-filled' : '';

  const handleAiFill = async () => {
    if (!aiText.trim() || aiLoading) return;
    setAiError(null);
    try {
      const { data } = await aiFillForm({ variables: { input: { text: aiText.trim() } } });
      const r = data?.aiFillJobForm;
      if (!r) throw new Error('empty');
      const f = r.fields || {};
      const filled = new Set<keyof FormData>();
      stopFilling();
      const prev = formRef.current;
      const next = (() => {
        // The AI may fill empty fields, or fields it filled before. It never overwrites what the buyer typed.
        const canSet = (k: keyof FormData, isEmpty: boolean) => isEmpty || aiFilled.has(k);
        const next = { ...prev };
        if (f.title && canSet('title', !prev.title.trim())) { next.title = f.title; filled.add('title'); }
        if (f.description && canSet('description', !prev.description.trim())) { next.description = f.description; filled.add('description'); }
        const catIdx = f.category ? CATEGORY_CODES.indexOf(f.category) : -1;
        if (catIdx >= 0 && canSet('category', !prev.category)) {
          next.category = CATEGORY_NAMES[catIdx];
          filled.add('category');
          const subIdx = f.subCategory ? SUBCATEGORY_CODES[catIdx].indexOf(f.subCategory) : -1;
          if (subIdx >= 0) { next.subcategory = CATEGORY_MAP[CATEGORY_NAMES[catIdx]].subcategories[subIdx]; filled.add('subcategory'); }
          else next.subcategory = '';
        } else if (catIdx >= 0 && prev.category === CATEGORY_NAMES[catIdx] && f.subCategory) {
          const subIdx = SUBCATEGORY_CODES[catIdx].indexOf(f.subCategory);
          if (subIdx >= 0 && canSet('subcategory', !prev.subcategory)) { next.subcategory = CATEGORY_MAP[prev.category].subcategories[subIdx]; filled.add('subcategory'); }
        }
        if (typeof f.budgetUsd === 'number' && canSet('budgetRange', !prev.budgetRange)) { next.budgetRange = String(f.budgetUsd); filled.add('budgetRange'); }
        if (f.deadline && canSet('deadline', !prev.deadline)) { next.deadline = f.deadline; filled.add('deadline'); }
        if (f.urgency && canSet('urgency', prev.urgency === 'normal')) {
          next.urgency = f.urgency.toLowerCase() as FormData['urgency'];
          if (f.urgency !== 'NORMAL') filled.add('urgency');
        }
        if (f.skills?.length && canSet('skills', prev.skills.length === 0)) { next.skills = f.skills; filled.add('skills'); }
        return next;
      })();
      beforeAi.current = prev;
      setAiFilled(new Set());
      // One field after another (all at once when the visitor asked for less motion).
      const pause = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220;
      Array.from(filled).forEach((key, i) => {
        fillTimers.current.push(
          window.setTimeout(() => {
            // Skip a field the buyer changed in the meantime.
            if (formRef.current[key] !== prev[key]) return;
            setForm((current) => ({ ...current, [key]: next[key] }));
            setAiFilled((current) => new Set(current).add(key));
          }, i * pause),
        );
      });
      setAiResult({
        questions: r.questions || [],
        providers: r.providers || [],
        providersMessage: r.providersMessage,
        providersExplainedByAi: !!r.providersExplainedByAi,
        location: r.location,
      });
    } catch (error) {
      setAiResult(null);
      setAiError(aiErrorText(error));
    }
  };

  /** Puts back what was there before, for the fields still marked as AI filled (edited fields stay). */
  const handleAiUndo = () => {
    stopFilling();
    const before = beforeAi.current;
    if (before) {
      setForm((current) => {
        const next: any = { ...current };
        aiFilled.forEach((key) => {
          next[key] = before[key];
        });
        return next;
      });
    }
    setAiFilled(new Set());
    setAiResult(null);
  };

  const handleAiClear = () => {
    stopFilling();
    setAiText('');
    setAiResult(null);
    setAiError(null);
    setAiFilled(new Set());
  };

  const addSkill = (skill: string) => {
    const trimmed = skill.trim();
    if (trimmed && !form.skills.includes(trimmed)) {
      update('skills', [...form.skills, trimmed]);
    }
    setSkillInput('');
  };

  const removeSkill = (skill: string) => update('skills', form.skills.filter((s) => s !== skill));

  const filledFields = [form.title, form.category, form.budgetRange, form.deadline, form.description].filter(Boolean).length;
  const progressPct = Math.round((filledFields / 5) * 100);

  // Map urgency from form to backend format
  const mapUrgency = (urgency: string): string => {
    switch (urgency.toLowerCase()) {
      case 'urgent': return 'URGENT';
      case 'critical': return 'CRITICAL';
      default: return 'NORMAL';
    }
  };

  // Map status to backend format (simplified enums)
  const mapStatus = (status: 'DRAFT' | 'PUBLISHED'): string => {
    // DRAFT → Editing/private
    // PUBLISHED → OPEN (Published, Quotes allowed, Editable)
    return status === 'DRAFT' ? tr('DRAFT') : tr('OPEN');
  };

  const handleSubmit = async (status: 'DRAFT' | 'PUBLISHED') => {
    if (!organizationId) {
      showToast(tr('Please create an organization first before posting a service request.'), 'error');
      router.push('/organizations');
      return;
    }

    // Validate required fields
    if (!form.title.trim()) {
      showToast(tr('Please enter a title for your service request.'), 'error');
      return;
    }
    if (!form.description.trim()) {
      showToast(tr('Please enter a description for your service request.'), 'error');
      return;
    }
    if (!form.category) {
      showToast(tr('Please select a category.'), 'error');
      return;
    }
    if (!form.budgetRange.trim()) {
      showToast(tr('Please enter a budget range.'), 'error');
      return;
    }
    const deadlineMsg = deadlineError(form.deadline);
    if (deadlineMsg) {
      showToast(deadlineMsg, 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const input: any = {
        reqTitle: form.title.trim(),
        reqDescription: form.description.trim(),
        reqBuyerOrgId: organizationId,
        reqCategory: categoryCode(form.category),
        reqBudgetRange: `$${Number(form.budgetRange.trim())}`,
        reqDeadline: new Date(form.deadline).toISOString(),
        reqUrgency: mapUrgency(form.urgency),
        reqStatus: mapStatus(status), // Use simplified enum mapping
      };

      // Optional fields
      if (form.subcategory) {
        input.reqSubCategory = subCategoryCode(form.subcategory);
      }
      if (form.skills.length > 0) {
        input.reqSkillsNeeded = form.skills;
      }

      await createServiceRequest({
        variables: { input },
      });
    } catch (error) {
      // Error handled in onError callback
    }
  };

  return (
    <div className="flex h-screen w-full bg-dashboard-canvas overflow-hidden antialiased">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <main className="flex-1 overflow-y-auto bg-dashboard-canvas">
          <div className="max-w-6xl mx-auto px-4 sm:px-10 py-6 sm:py-10">

            {/* ── Back + Title ─────────────────────── */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.back()}
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  <span className="material-symbols-outlined">arrow_back</span>
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{tr('Post New Service Request')}</h1>
                  <p className="text-sm text-slate-500 font-medium mt-0.5">{tr('Fill in the details to publish to the marketplace')}</p>
                </div>
              </div>

              {/* Progress pill */}
              <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-full px-4 py-2">
                <div className="w-24 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[var(--primary)] rounded-full transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-slate-500">{progressPct}%</span>
              </div>
            </div>

            {/* ── Step Indicator ───────────────────── */}
            <div className="flex items-center gap-3 mb-8">
              {[
                { n: 1, label: tr('Request Details') },
                { n: 2, label: tr('Review & Post') },
              ].map((s, i) => (
                <React.Fragment key={s.n}>
                  {i > 0 && <div className="flex-1 h-px bg-slate-200" />}
                  <button
                    onClick={() => setStep(s.n as 1 | 2)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                      step === s.n
                        ? 'bg-[var(--primary)] text-white shadow-sm'
                        : step > s.n
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-white border border-slate-200 text-slate-400'
                    }`}
                  >
                    <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      step === s.n ? 'bg-white/20 text-white' : step > s.n ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-100 text-slate-400'
                    }`}>
                      {step > s.n ? '✓' : s.n}
                    </span>
                    {s.label}
                  </button>
                </React.Fragment>
              ))}
            </div>

            {/* ── Two-Column Layout ────────────────── */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

              {/* LEFT — Form */}
              <div className="lg:col-span-8 space-y-6 min-w-0">

                {step === 1 && (
                  <>
                    {/* AI assistant */}
                    <AiAssistBox
                      focus={!!router.query.ai}
                      text={aiText}
                      onTextChange={setAiText}
                      onSubmit={handleAiFill}
                      onClear={handleAiClear}
                      onUndo={handleAiUndo}
                      loading={aiLoading}
                      error={aiError}
                      result={aiResult}
                      filledCount={aiFilled.size}
                    />

                    {/* Organization */}
                    {userOrganization ? (
                      <div className="bg-white border border-slate-200 rounded-xl p-8">
                        <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
                          <span className="material-symbols-outlined text-[var(--primary)]">business</span>
                          {tr('Organization')}
                        </h3>
                        <p className="text-sm text-slate-500 mb-6">{tr('Posting as your organization')}</p>

                        <div className="flex items-center gap-3 p-4 border border-[var(--primary)] bg-indigo-50/50 rounded-lg">
                          {userOrganization.organizationImage ? (
                            <div className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden">
                              <img 
                                src={getImageUrl(userOrganization.organizationImage)} 
                                alt={userOrganization.organizationName || tr('Organization')} 
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-sm font-bold">
                              {(() => {
                                const name = userOrganization.organizationName || msg('Organization');
                                return name
                                  .split(' ')
                                  .map((word: string) => word[0])
                                  .join('')
                                  .toUpperCase()
                                  .slice(0, 2);
                              })()}
                            </div>
                          )}
                          <span className="text-sm font-bold text-slate-900 flex-1">
                            {userOrganization.organizationName || tr('Organization')}
                          </span>
                          <span className="material-symbols-outlined text-[var(--primary)] text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                            check_circle
                          </span>
                        </div>
                      </div>
                    ) : orgLoading ? (
                      <div className="bg-white border border-slate-200 rounded-xl p-8">
                        <p className="text-sm text-slate-500">{tr('Loading organization...')}</p>
                      </div>
                    ) : (
                      <div className="bg-white border border-slate-200 rounded-xl p-8">
                        <p className="text-sm text-slate-500 mb-4">{tr('Please create an organization first.')}</p>
                        <button
                          onClick={() => router.push('/organizations')}
                          className="px-4 py-2 bg-[var(--primary)] text-white rounded-lg text-sm font-bold hover:bg-indigo-700 transition-colors"
                        >
                          {tr('Create Organization')}
                        </button>
                      </div>
                    )}

                    {/* Title & Category */}
                    <div className="bg-white border border-slate-200 rounded-xl p-8">
                      <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[var(--primary)]">edit_note</span>
                        {tr('Request Details')}
                      </h3>
                      <p className="text-sm text-slate-500 mb-6">{tr('Describe what you need from service providers')}</p>

                      <div className="space-y-6">
                        <div className={hl('title')}>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                            {tr('Request Title')}{' '}<span className="text-red-400">*</span>
                          </label>
                          <input
                            type="text"
                            value={form.title}
                            onChange={(e) => update('title', e.target.value)}
                            placeholder={tr('e.g. Web Design & Brand Identity Refresh')}
                            className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 placeholder:text-slate-300"
                          />
                        </div>

                        {/* Category Selection */}
                        <div className={hl('category')}>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                            {tr('Category')}{' '}<span className="text-red-400">*</span>
                          </label>
                          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                            {CATEGORY_NAMES.map((cat) => {
                              const data = CATEGORY_MAP[cat];
                              const isSelected = form.category === cat;
                              return (
                                <button
                                  key={cat}
                                  onClick={() => {
                                    clearHighlight('category');
                                    clearHighlight('subcategory');
                                    setForm((prev) => ({
                                      ...prev,
                                      category: cat,
                                      subcategory: '',
                                      skills: [],
                                    }));
                                  }}
                                  className={`flex flex-col items-center gap-2 p-5 border rounded-xl text-center transition-all ${
                                    isSelected
                                      ? 'border-transparent bg-indigo-50 ring-1 ring-indigo-200'
                                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50/50'
                                  }`}
                                >
                                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${
                                    isSelected ? 'bg-indigo-100' : 'bg-slate-100'
                                  }`}>
                                    <span className={`material-symbols-outlined text-xl ${
                                      isSelected ? 'text-indigo-700' : 'text-slate-400'
                                    }`}>{data.icon}</span>
                                  </div>
                                  <span className={`text-sm font-bold leading-tight ${isSelected ? 'text-indigo-700' : 'text-slate-700'}`}>
                                    {tr(cat)}
                                  </span>
                                  {isSelected && (
                                    <span className="material-symbols-outlined text-base text-indigo-700" style={{ fontVariationSettings: "'FILL' 1" }}>
                                      check_circle
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Subcategory Pills */}
                        {form.category && CATEGORY_MAP[form.category] && (
                          <div className={hl('subcategory')}>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                              {tr('Subcategory')}{' '}<span className="text-red-400">*</span>
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {CATEGORY_MAP[form.category].subcategories.map((sub) => {
                                const isActive = form.subcategory === sub;
                                return (
                                  <button
                                    key={sub}
                                    onClick={() => update('subcategory', isActive ? '' : sub)}
                                    className={`px-4 py-2 rounded-full text-sm font-semibold transition-all border ${
                                      isActive
                                        ? 'bg-[var(--primary)] text-white border-[var(--primary)] shadow-sm'
                                        : 'bg-white text-slate-600 border-slate-200 hover:border-indigo-300 hover:text-indigo-600'
                                    }`}
                                  >
                                    {tr(sub)}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Urgency */}
                        <div className={hl('urgency')}>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                            {tr('Urgency')}
                          </label>
                          <div className="flex gap-2">
                            {(['normal', 'urgent', 'critical'] as const).map((u) => (
                              <button
                                key={u}
                                onClick={() => update('urgency', u)}
                                className={`flex-1 py-3 rounded-lg text-sm font-bold capitalize transition-all border ${
                                  form.urgency === u
                                    ? u === 'critical' ? 'bg-red-50 text-red-700 border-red-200'
                                      : u === 'urgent' ? 'bg-amber-50 text-amber-700 border-amber-200'
                                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-white text-slate-400 border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                {codeLabel('urgency', u)}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className={hl('description')}>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                            {tr('Description')}{' '}<span className="text-red-400">*</span>
                          </label>
                          <textarea
                            rows={12}
                            value={form.description}
                            onChange={(e) => update('description', e.target.value)}
                            placeholder={tr('Describe the scope of work, deliverables, and any special requirements...')}
                            className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 resize-y placeholder:text-slate-300"
                          />
                          <p className="text-xs text-slate-400 mt-1.5 text-right">{form.description.length} / 2000</p>
                        </div>
                      </div>
                    </div>

                    {/* Budget & Timeline */}
                    <div className="bg-white border border-slate-200 rounded-xl p-8">
                      <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[var(--primary)]">payments</span>
                        {tr('Budget & Timeline')}
                      </h3>
                      <p className="text-sm text-slate-500 mb-6">{tr('Set your expected budget range and project deadline')}</p>

                      <div className="grid grid-cols-2 gap-6">
                        <div className={hl('budgetRange')}>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                            {tr('Budget Range')}{' '}<span className="text-red-400">*</span>
                          </label>
                          <div className="relative">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">
                              {currency()}
                            </span>
                            <input
                              type="number"
                              min={0}
                              value={form.budgetRange}
                              onChange={(e) => update('budgetRange', e.target.value.replace(/[^\d]/g, ''))}
                              placeholder="3500"
                              className="w-full border border-slate-200 rounded-lg pl-8 pr-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50 placeholder:text-slate-300"
                            />
                          </div>
                          <p className="text-xs text-slate-400 mt-1.5">{tr('Enter numeric budget amount (e.g., 3500). $ will be added automatically.')}</p>
                        </div>
                        <div className={hl('deadline')}>
                          <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                            {tr('Deadline')}{' '}<span className="text-red-400">*</span>
                          </label>
                          <input
                            type="date"
                            min={deadlineBounds().min}
                            max={deadlineBounds().max}
                            value={form.deadline}
                            onChange={(e) => update('deadline', e.target.value)}
                            className="w-full border border-slate-200 rounded-lg px-4 py-3.5 text-sm font-medium text-slate-900 focus:ring-[var(--primary)] focus:border-[var(--primary)] bg-slate-50/50"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Skills / Tags — dynamic based on category */}
                    <div className={`bg-white border rounded-xl p-8 ${aiFilled.has('skills') ? 'border-slate-200 ai-filled' : 'border-slate-200'}`}>
                      <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
                        <span className="material-symbols-outlined text-[var(--primary)]">sell</span>
                        {tr('Required Skills')}
                      </h3>
                      <p className="text-sm text-slate-500 mb-6">
                        {form.category
                          ? <>{tr('Skills for')}{' '}<span className="font-bold text-slate-700">{tr(form.category)}</span>{' '}{tr('— click to add or type your own')}</>
                          : tr('Select a category above to see relevant skills')
                        }
                      </p>

                      {/* Chip input */}
                      <div className="flex flex-wrap items-center gap-2 p-3 border border-slate-200 rounded-lg bg-slate-50/50 mb-4 min-h-[48px]">
                        {form.skills.map((s) => (
                          <span key={s} className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-md border border-indigo-100">
                            {s}
                            <button onClick={() => removeSkill(s)} className="hover:text-red-500 transition-colors">
                              <span className="material-symbols-outlined text-sm">close</span>
                            </button>
                          </span>
                        ))}
                        <input
                          type="text"
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput); } }}
                          placeholder={form.skills.length ? tr('Add more...') : tr('Type a skill and press Enter...')}
                          className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-sm text-slate-900 placeholder:text-slate-300"
                        />
                      </div>

                      {/* Dynamic suggestions based on selected category */}
                      {form.category && CATEGORY_MAP[form.category] ? (
                        <div className="flex flex-wrap gap-2">
                          {CATEGORY_MAP[form.category].skills
                            .filter((s) => !form.skills.includes(s))
                            .map((s) => (
                              <button
                                key={s}
                                onClick={() => addSkill(s)}
                                className="px-3 py-1.5 border border-dashed border-slate-200 rounded-lg text-xs font-medium text-slate-500 hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all"
                              >
                                + {s}
                              </button>
                            ))}
                        </div>
                      ) : (
                        <div className="py-6 text-center">
                          <span className="material-symbols-outlined text-slate-300 text-3xl mb-2 block">category</span>
                          <p className="text-sm text-slate-400">{tr('Pick a category to see suggested skills')}</p>
                        </div>
                      )}
                    </div>
                    {/* 3 matching providers (AI suggests, the buyer decides) */}
                    <AiProviders result={aiResult} loading={aiLoading} />
                  </>
                )}

                {step === 2 && (
                  <>
                    {/* Full preview */}
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
                      <div className="px-8 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
                        <div>
                          <h3 className="text-base font-bold text-slate-900">{tr('Review Your Request')}</h3>
                          <p className="text-sm text-slate-500 mt-0.5">{tr('Make sure everything looks correct before publishing')}</p>
                        </div>
                        <button
                          onClick={() => setStep(1)}
                          className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-white transition-colors flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-sm">edit</span>
                          {tr('Edit')}
                        </button>
                      </div>

                      <div className="p-8 space-y-8">
                        {/* Title section */}
                        <div className="flex items-start justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-2">
                              {userOrganization && (
                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-slate-100 rounded text-xs font-semibold text-slate-600">
                                  {userOrganization.organizationName || tr('Organization')}
                                </span>
                              )}
                              <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                                form.urgency === 'critical' ? 'bg-red-50 text-red-700 border border-red-100'
                                  : form.urgency === 'urgent' ? 'bg-amber-50 text-amber-700 border border-amber-100'
                                  : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              }`}>
                                {codeLabel('urgency', form.urgency)}
                              </span>
                            </div>
                            <h2 className="text-xl font-bold text-slate-900">{form.title || tr('Untitled Request')}</h2>
                          </div>
                          <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200 uppercase">
                            {tr('Draft')}
                          </span>
                        </div>

                        {/* Meta grid */}
                        <div className="grid grid-cols-4 gap-6 p-5 bg-slate-50 rounded-xl">
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-slate-400 text-lg">payments</span>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Budget')}</p>
                              <p className="text-sm font-bold text-slate-700">
                                {form.budgetRange || <span className="text-slate-300">{tr('Not set')}</span>}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-slate-400 text-lg">calendar_month</span>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Deadline')}</p>
                              <p className="text-sm font-bold text-slate-700">
                                {form.deadline
                                  ? new Date(form.deadline).toLocaleDateString(dateLocale(), { month: 'short', day: 'numeric', year: 'numeric' })
                                  : '—'}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-slate-400 text-lg">sell</span>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Category')}</p>
                              <p className="text-sm font-bold text-slate-700">{form.category || '—'}</p>
                              {form.subcategory && (
                                <p className="text-xs text-slate-500 mt-0.5">{tr(form.subcategory)}</p>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-slate-400 text-lg">speed</span>
                            <div>
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{tr('Urgency')}</p>
                              <p className="text-sm font-bold text-slate-700">{codeLabel('urgency', form.urgency)}</p>
                            </div>
                          </div>
                        </div>

                        {/* Description */}
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{tr('Description')}</h4>
                          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap break-words overflow-hidden">
                            {form.description || <span className="text-slate-300 italic">{tr('No description provided')}</span>}
                          </p>
                        </div>

                        {/* Skills */}
                        {form.skills.length > 0 && (
                          <div>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{tr('Required Skills')}</h4>
                            <div className="flex flex-wrap gap-2">
                              {form.skills.map((s) => (
                                <span key={s} className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-bold rounded-md border border-indigo-100">{s}</span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Terms note */}
                    <div className="flex items-start gap-3 p-5 bg-amber-50 border border-amber-100 rounded-xl">
                      <span className="material-symbols-outlined text-amber-600 text-xl mt-0.5">info</span>
                      <div>
                        <p className="text-sm font-bold text-amber-900">{tr('Before you post')}</p>
                        <p className="text-xs text-amber-700 mt-0.5 leading-relaxed">
                          {tr('By publishing this request, you agree to SME Connect\'s Terms of Service. Providers will be able to view your request and submit quotes. You can edit or close this request at any time.')}
                        </p>
                      </div>
                    </div>
                  </>
                )}

                {/* ── Action buttons ──────────────── */}
                <div className="flex items-center justify-between pt-2">
                  {step === 2 ? (
                    <>
                      <button
                        onClick={() => setStep(1)}
                        className="px-5 py-2.5 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-white transition-colors flex items-center gap-2"
                      >
                        <span className="material-symbols-outlined text-lg">arrow_back</span>
                        {tr('Back to Edit')}
                      </button>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleSubmit('DRAFT')}
                          disabled={isSubmitting}
                          className="px-5 py-2.5 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSubmitting ? tr('Saving...') : tr('Save as Draft')}
                        </button>
                        <button
                          onClick={() => handleSubmit('PUBLISHED')}
                          disabled={isSubmitting}
                          className="bg-[var(--primary)] hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <span className="material-symbols-outlined text-lg">send</span>
                          {isSubmitting ? tr('Publishing...') : tr('Publish Request')}
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={() => router.back()}
                        className="px-5 py-2.5 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-white transition-colors"
                      >
                        {tr('Cancel')}
                      </button>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => handleSubmit('DRAFT')}
                          disabled={isSubmitting}
                          className="px-5 py-2.5 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isSubmitting ? tr('Saving...') : tr('Save as Draft')}
                        </button>
                        <button
                          onClick={() => setStep(2)}
                          disabled={isSubmitting}
                          className="bg-[var(--primary)] hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-bold text-sm flex items-center gap-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {tr('Preview')}
                          <span className="material-symbols-outlined text-lg">arrow_forward</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* RIGHT — Sticky preview */}
              <div className="lg:col-span-4">
                <div className="space-y-6 lg:sticky lg:top-28 lg:self-start">
                  <PreviewCard form={form} userOrganization={userOrganization} />

                  {/* Tips card */}
                  <div className="bg-white border border-slate-200 rounded-xl p-6">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{tr('Tips for Success')}</h4>
                    <ul className="space-y-3">
                      {[
                        { icon: 'title', tip: msg('Use a clear, specific title') },
                        { icon: 'payments', tip: msg('Set a realistic budget range') },
                        { icon: 'description', tip: msg('Describe deliverables in detail') },
                        { icon: 'calendar_month', tip: msg('Allow enough time for quality work') },
                        { icon: 'sell', tip: msg('Add relevant skills and tags') },
                      ].map((t) => (
                        <li key={t.icon} className="flex items-start gap-2.5">
                          <span className="material-symbols-outlined text-emerald-500 text-lg mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                          <span className="text-sm text-slate-600 font-medium">{tr(t.tip)}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* ── Management Footer ─────────────── */}
            <div className="flex flex-wrap items-center gap-4 pt-10 mt-10 border-t border-[var(--border)]">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-4">{tr('Management')}</p>
              <button
                onClick={() => router.push('/marketplace')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <span className="material-symbols-outlined text-lg">groups</span>
                {tr('Browse Talent')}
              </button>
              <button
                onClick={() => router.push('/organizations')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <span className="material-symbols-outlined text-lg">settings_suggest</span>
                {tr('Manage Organizations')}
              </button>
              <button
                onClick={() => router.push('/help-support')}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <span className="material-symbols-outlined text-lg">help</span>
                {tr('Help & Support')}
              </button>
            </div>
            <div className="pb-8 mt-4">
              <p className="text-xs text-slate-400 font-medium">{tr('© 2024 SME Connect. Enterprise Buyer Protocol v2.4.1')}</p>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
