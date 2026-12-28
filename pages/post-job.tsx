/** Buyer posts a request: fill the form (with optional AI help), review it, then publish or save a draft. */


import React from 'react';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../apollo/store';
import { isLoggedIn, getTokenRole } from '../libs/auth';
import { Sidebar } from '../libs/components/dashboard/Sidebar';
import { AiForBuyersModal } from '../libs/components/common/AiLink';
import { tr, msg } from '../libs/i18n';
import { PreviewCard } from '../libs/components/post-job/PreviewCard';
import { jobSubmitActions } from '../libs/components/post-job/jobSubmitActions';
import { aiAssistantActions } from '../libs/components/post-job/aiAssistantActions';
import { jobFormFields } from '../libs/components/post-job/jobFormFields';
import { useJobPostingEffects } from '../libs/components/post-job/useJobPostingEffects';
import { useAiAssistantState } from '../libs/components/post-job/useAiAssistantState';
import { useBuyerOrganizationLookup } from '../libs/components/post-job/useBuyerOrganizationLookup';
import { useJobFormState } from '../libs/components/post-job/useJobFormState';
import { JobFormActions } from '../libs/components/post-job/JobFormActions';
import { JobReviewStep } from '../libs/components/post-job/JobReviewStep';
import { JobDetailsStep } from '../libs/components/post-job/JobDetailsStep';

function PostJobStepIndicator({ setStep, step }: Pick<ReturnType<typeof useJobFormState>, 'setStep' | 'step'>) {
  return (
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
  );
}

type PostJobFormProps = Pick<ReturnType<typeof useJobFormState>, 'step' | 'form' | 'setForm' | 'skillInput' | 'setSkillInput' | 'setStep' | 'isSubmitting'>
  & Pick<ReturnType<typeof useAiAssistantState>, 'aiText' | 'setAiText' | 'aiError' | 'aiResult' | 'aiFilled'>
  & Pick<ReturnType<typeof aiAssistantActions>, 'handleAiFill' | 'handleAiClear' | 'handleAiUndo'>
  & Pick<ReturnType<typeof useJobPostingEffects>, 'aiLoading'>
  & Pick<ReturnType<typeof useBuyerOrganizationLookup>, 'userOrganization' | 'getImageUrl' | 'orgLoading'>
  & Pick<ReturnType<typeof jobSubmitActions>, 'handleSubmit'>
  & Record<'router' | 'hl' | 'update' | 'clearHighlight', any>
  & { removeSkill: (skill: string) => void; addSkill: (skill: string) => void };

function PostJobForm({ step, router, aiText, setAiText, handleAiFill, handleAiClear, handleAiUndo, aiLoading, aiError, aiResult, aiFilled, userOrganization, getImageUrl, orgLoading, hl, form, update, clearHighlight, setForm, removeSkill, skillInput, setSkillInput, addSkill, setStep, handleSubmit, isSubmitting }: PostJobFormProps) {
  return (
    <div className="lg:col-span-8 space-y-6 min-w-0">

      {step === 1 && (
        <JobDetailsStep
          router={router}
          aiText={aiText}
          setAiText={setAiText}
          handleAiFill={handleAiFill}
          handleAiClear={handleAiClear}
          handleAiUndo={handleAiUndo}
          aiLoading={aiLoading}
          aiError={aiError}
          aiResult={aiResult}
          aiFilled={aiFilled}
          userOrganization={userOrganization}
          getImageUrl={getImageUrl}
          orgLoading={orgLoading}
          hl={hl}
          form={form}
          update={update}
          clearHighlight={clearHighlight}
          setForm={setForm}
          removeSkill={removeSkill}
          skillInput={skillInput}
          setSkillInput={setSkillInput}
          addSkill={addSkill}
        />
      )}

      {step === 2 && (
        <JobReviewStep setStep={setStep} userOrganization={userOrganization} form={form} />
      )}

      {/* ── Action buttons ──────────────── */}
      <JobFormActions
        step={step}
        setStep={setStep}
        handleSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        router={router}
      />
    </div>
  );
}

type PostJobColumnsProps = Pick<ReturnType<typeof useJobFormState>, 'step' | 'form' | 'setForm' | 'skillInput' | 'setSkillInput' | 'setStep' | 'isSubmitting'>
  & Pick<ReturnType<typeof useAiAssistantState>, 'aiText' | 'setAiText' | 'aiError' | 'aiResult' | 'aiFilled'>
  & Pick<ReturnType<typeof aiAssistantActions>, 'handleAiFill' | 'handleAiClear' | 'handleAiUndo'>
  & Pick<ReturnType<typeof useJobPostingEffects>, 'aiLoading'>
  & Pick<ReturnType<typeof useBuyerOrganizationLookup>, 'userOrganization' | 'getImageUrl' | 'orgLoading'>
  & Pick<ReturnType<typeof jobSubmitActions>, 'handleSubmit'>
  & Record<'router' | 'hl' | 'update' | 'clearHighlight', any>
  & { removeSkill: (skill: string) => void; addSkill: (skill: string) => void };

function PostJobColumns({ step, router, aiText, setAiText, handleAiFill, handleAiClear, handleAiUndo, aiLoading, aiError, aiResult, aiFilled, userOrganization, getImageUrl, orgLoading, hl, form, update, clearHighlight, setForm, removeSkill, skillInput, setSkillInput, addSkill, setStep, handleSubmit, isSubmitting }: PostJobColumnsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

      {/* LEFT — Form */}
      <PostJobForm step={step} router={router} aiText={aiText} setAiText={setAiText} handleAiFill={handleAiFill} handleAiClear={handleAiClear} handleAiUndo={handleAiUndo} aiLoading={aiLoading} aiError={aiError} aiResult={aiResult} aiFilled={aiFilled} userOrganization={userOrganization} getImageUrl={getImageUrl} orgLoading={orgLoading} hl={hl} form={form} update={update} clearHighlight={clearHighlight} setForm={setForm} removeSkill={removeSkill} skillInput={skillInput} setSkillInput={setSkillInput} addSkill={addSkill} setStep={setStep} handleSubmit={handleSubmit} isSubmitting={isSubmitting} />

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
                  <span translate="no" className="notranslate material-symbols-outlined text-emerald-500 text-lg mt-0.5" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                  <span className="text-sm text-slate-600 font-medium">{tr(t.tip)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

type PostJobContentProps = Pick<ReturnType<typeof useJobFormState>, 'setStep' | 'step' | 'form' | 'setForm' | 'skillInput' | 'setSkillInput' | 'isSubmitting'>
  & Pick<ReturnType<typeof useAiAssistantState>, 'aiText' | 'setAiText' | 'aiError' | 'aiResult' | 'aiFilled'>
  & Pick<ReturnType<typeof aiAssistantActions>, 'handleAiFill' | 'handleAiClear' | 'handleAiUndo'>
  & Pick<ReturnType<typeof useJobPostingEffects>, 'aiLoading'>
  & Pick<ReturnType<typeof useBuyerOrganizationLookup>, 'userOrganization' | 'getImageUrl' | 'orgLoading'>
  & Pick<ReturnType<typeof jobSubmitActions>, 'handleSubmit'>
  & Record<'router' | 'hl' | 'update' | 'clearHighlight', any>
  & { progressPct: number; removeSkill: (skill: string) => void; addSkill: (skill: string) => void };

function PostJobFooter({ router }: Pick<PostJobContentProps, 'router'>) {
  return (
    <div className="flex flex-wrap items-center gap-4 pt-10 mt-10 border-t border-[var(--border)]">
      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mr-4">{tr('Management')}</p>
      <button
        onClick={() => router.push('/marketplace')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">groups</span>
        {tr('Browse Talent')}
      </button>
      <button
        onClick={() => router.push('/organizations')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">settings_suggest</span>
        {tr('Manage Organizations')}
      </button>
      <button
        onClick={() => router.push('/help-support')}
        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-md text-sm font-semibold text-slate-600 hover:bg-slate-50 transition-colors"
      >
        <span translate="no" className="notranslate material-symbols-outlined text-lg">help</span>
        {tr('Help & Support')}
      </button>
    </div>
  );
}

function PostJobContent({ router, progressPct, setStep, step, aiText, setAiText, handleAiFill, handleAiClear, handleAiUndo, aiLoading, aiError, aiResult, aiFilled, userOrganization, getImageUrl, orgLoading, hl, form, update, clearHighlight, setForm, removeSkill, skillInput, setSkillInput, addSkill, handleSubmit, isSubmitting }: PostJobContentProps) {
  return (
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
                <span translate="no" className="notranslate material-symbols-outlined">arrow_back</span>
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
          <PostJobStepIndicator setStep={setStep} step={step} />

          {/* ── Two-Column Layout ────────────────── */}
          <PostJobColumns step={step} router={router} aiText={aiText} setAiText={setAiText} handleAiFill={handleAiFill} handleAiClear={handleAiClear} handleAiUndo={handleAiUndo} aiLoading={aiLoading} aiError={aiError} aiResult={aiResult} aiFilled={aiFilled} userOrganization={userOrganization} getImageUrl={getImageUrl} orgLoading={orgLoading} hl={hl} form={form} update={update} clearHighlight={clearHighlight} setForm={setForm} removeSkill={removeSkill} skillInput={skillInput} setSkillInput={setSkillInput} addSkill={addSkill} setStep={setStep} handleSubmit={handleSubmit} isSubmitting={isSubmitting} />

          {/* ── Management Footer ─────────────── */}
          <PostJobFooter router={router} />
          <div className="pb-8 mt-4">
            <p className="text-xs text-slate-400 font-medium">{tr('© {value} SME Connect. All rights reserved.', { value: new Date().getFullYear() })}</p>
          </div>

        </div>
      </main>
    </div>
  );
}

type PostJobActionsArgs = Record<'form' | 'update' | 'organizationId' | 'router' | 'createServiceRequest', any>
  & { setSkillInput: React.Dispatch<React.SetStateAction<string>>; setIsSubmitting: React.Dispatch<React.SetStateAction<boolean>> };

function postJobActions({ form, update, setSkillInput, organizationId, router, setIsSubmitting, createServiceRequest }: PostJobActionsArgs) {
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

  const { handleSubmit } = jobSubmitActions({ organizationId, router, form, setIsSubmitting, createServiceRequest });

  return { progressPct, removeSkill, addSkill, handleSubmit };
}

/* ═══════════════════════════════════════════════════════════
   Post Job Page
   ═══════════════════════════════════════════════════════════ */
export default function PostJobPage() {
  const router = useRouter();
  const currentUser = useReactiveVar(userVar);
  const { form, setIsSubmitting, setMounted, mounted, setForm, setSkillInput, setStep, step, skillInput, isSubmitting } = useJobFormState();

  const { organizationId, userOrganization, getImageUrl, orgLoading } = useBuyerOrganizationLookup();

  const {
    setAiFilled, aiFilled, aiText, setAiError, stopFilling, formRef, beforeAi, fillTimers, setAiResult, setAiText,
    aiError, aiResult,
  } = useAiAssistantState({ form });
  const { aiLoading, aiFillForm, createServiceRequest } = useJobPostingEffects({ setIsSubmitting, router, setMounted, mounted, currentUser });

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

  const { update, hl, clearHighlight } = jobFormFields({ setAiFilled, setForm, aiFilled });

  const { handleAiFill, handleAiClear, handleAiUndo } = aiAssistantActions({ aiText, aiLoading, setAiError, aiFillForm, stopFilling, formRef, aiFilled, beforeAi, setAiFilled, fillTimers, setForm, setAiResult, setAiText });

  const { progressPct, removeSkill, addSkill, handleSubmit } = postJobActions({ form, update, setSkillInput, organizationId, router, setIsSubmitting, createServiceRequest });

  return (
    <div className="flex h-screen w-full bg-dashboard-canvas overflow-hidden antialiased">
      <Sidebar />

      <PostJobContent router={router} progressPct={progressPct} setStep={setStep} step={step} aiText={aiText} setAiText={setAiText} handleAiFill={handleAiFill} handleAiClear={handleAiClear} handleAiUndo={handleAiUndo} aiLoading={aiLoading} aiError={aiError} aiResult={aiResult} aiFilled={aiFilled} userOrganization={userOrganization} getImageUrl={getImageUrl} orgLoading={orgLoading} hl={hl} form={form} update={update} clearHighlight={clearHighlight} setForm={setForm} removeSkill={removeSkill} skillInput={skillInput} setSkillInput={setSkillInput} addSkill={addSkill} handleSubmit={handleSubmit} isSubmitting={isSubmitting} />
    </div>
  );
}
