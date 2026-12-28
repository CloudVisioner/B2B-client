import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { getImageUrl } from '@/config/urls';
import { initialsAvatarUrl, showInitialsOnError } from '@/libs/utils/initialsAvatar';
import { tr, msg, plural } from '../../i18n';

export const AI_MAX_CHARS = 1000;

const EXAMPLES = [
  { label: msg('Website for a bakery'), text: msg('I need a website for my bakery in Seoul with online orders. Budget around 3000 dollars, ready in two months.') },
  { label: msg('Logo and brand guide'), text: msg('We are opening a coffee shop and need a logo and a simple brand guide. About 1500 dollars, within 6 weeks.') },
  { label: msg('Monthly bookkeeping'), text: msg('Looking for someone to do monthly bookkeeping and VAT filing for a 6 person company. 300 dollars a month, starting next month.') },
];

export interface AiProvider {
  orgId: string;
  name: string;
  city?: string | null;
  country?: string | null;
  rating?: number | null;
  reason?: string | null;
  serviceTitle?: string | null;
  avatar?: string | null;
}

export interface AiResult {
  questions: string[];
  providers: AiProvider[];
  providersMessage?: string | null;
  providersExplainedByAi: boolean;
  location?: string | null;
}

interface BoxProps {
  text: string;
  onTextChange: (value: string) => void;
  onSubmit: () => void;
  onClear: () => void;
  onUndo: () => void;
  loading: boolean;
  error: string | null;
  result: AiResult | null;
  filledCount: number;
  /** The visitor came through a "Try AI" link: bring the box into view. */
  focus?: boolean;
}

type AiAssistHeaderProps = Pick<BoxProps, 'loading' | 'onTextChange'>
  & { setHint: React.Dispatch<React.SetStateAction<boolean>> };

function AiAssistHeader({ loading, setHint, onTextChange }: AiAssistHeaderProps) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {EXAMPLES.map((ex) => (
        <button
          key={ex.label}
          type="button"
          disabled={loading}
          onClick={() => {
            setHint(false);
            onTextChange(tr(ex.text));
          }}
          className="rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-semibold text-violet-700 hover:border-violet-400 transition-colors disabled:opacity-60"
        >
          {tr(ex.label)}
        </button>
      ))}
    </div>
  );
}

type AiAssistInputProps = Pick<BoxProps, 'result' | 'text' | 'loading' | 'onClear'>
  & { left: number; send: () => void };

function AiAssistInput({ left, result, text, loading, onClear, send }: AiAssistInputProps) {
  return (
    <div className="mt-3 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
      <span className={`text-xs ${left < 100 ? 'text-amber-600' : 'text-slate-400'}`}>{plural(left, msg('{n} character left'), msg('{n} characters left'))}</span>
      <div className="flex items-center gap-2">
        {(result || text) && !loading && (
          <button
            type="button"
            onClick={onClear}
            className="px-4 py-2.5 rounded-lg text-sm font-bold text-slate-500 hover:bg-white/70 transition-colors"
          >
            {tr('Clear')}
          </button>
        )}
        <button
          type="button"
          onClick={send}
          aria-busy={loading}
          className="flex-1 sm:flex-none bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
        >
          {loading ? (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-lg animate-spin">progress_activity</span>
              {tr('Reading your request…')}
            </>
          ) : (
            <>
              <span translate="no" className="notranslate material-symbols-outlined text-lg">auto_awesome</span>
              {result ? tr('Fill again') : tr('Fill with AI')}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function AiAssistResult({ result, error, filledCount, onUndo }: Pick<BoxProps, 'result' | 'error' | 'filledCount' | 'onUndo'>) {
  return (
    result && !error && (
      <div className="mt-4 space-y-3" aria-live="polite">
        <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <span translate="no" className="notranslate material-symbols-outlined text-lg">check_circle</span>
          <span>
            {filledCount > 0
              ? plural(filledCount, msg('AI filled {n} field (outlined below). Please check it and edit anything you like.'), msg('AI filled {n} fields (outlined below). Please check them and edit anything you like.'))
              : tr('AI could not find details to fill in yet. Add more detail and try again, or fill the form yourself.')}
          </span>
          {filledCount > 0 && (
            <button type="button" onClick={onUndo} className="ml-auto shrink-0 font-bold underline hover:no-underline">
              {tr('Undo')}
            </button>
          )}
        </div>

        {result.questions.length > 0 && (
          <div className="rounded-lg border border-violet-200 bg-white px-4 py-3">
            <p className="text-xs font-bold text-violet-700 uppercase tracking-wider mb-2">{tr('To fill the rest, tell us')}</p>
            <ul className="space-y-1.5">
              {result.questions.map((q) => (
                <li key={q} className="flex items-start gap-2 text-sm text-slate-700">
                  <span translate="no" className="notranslate material-symbols-outlined text-base text-violet-500">help</span>
                  {q}
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-400 mt-2">{tr('Answer in the box above and click "Fill again". Or fill these fields yourself.')}</p>
          </div>
        )}
      </div>
    )
  );
}

/** "Describe what you need" box at the top of the post-job page. AI only suggests: the buyer posts. */
export function AiAssistBox({ text, onTextChange, onSubmit, onClear, onUndo, loading, error, result, filledCount, focus }: BoxProps) {
  const left = AI_MAX_CHARS - text.length;
  const [hint, setHint] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (!focus) return;
    input.current?.focus({ preventScroll: true });
    input.current?.scrollIntoView({ block: 'center' });
  }, [focus]);
  const send = () => {
    if (loading) return;
    if (!text.trim()) {
      setHint(true);
      input.current?.focus();
      return;
    }
    onSubmit();
  };

  return (
    <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-200 rounded-xl p-5 sm:p-8">
      <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-violet-600">auto_awesome</span>
        {tr('Describe what you need')}
      </h3>
      <p className="text-sm text-slate-600 mb-4">
        {tr('Write one or a few sentences. AI fills the form for you. You can change everything, and nothing is posted until you click Post.')}
      </p>

      <textarea
        ref={input}
        value={text}
        onChange={(e) => {
          setHint(false);
          onTextChange(e.target.value.slice(0, AI_MAX_CHARS));
        }}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') send();
        }}
        rows={4}
        disabled={loading}
        aria-label={tr('Describe what you need')}
        placeholder={tr('e.g. I need a website for my bakery in Berlin with online orders. Budget around 3000 dollars, ready by the end of March.')}
        className="w-full border border-violet-200 rounded-lg px-4 py-3 text-sm text-slate-900 bg-white focus:ring-violet-400 focus:border-violet-400 placeholder:text-slate-400 disabled:opacity-60"
      />

      {hint && (
        <p role="alert" className="mt-2 text-sm font-medium text-violet-700">
          {tr('Write a sentence about what you need first, or pick an example below.')}
        </p>
      )}

      <AiAssistHeader loading={loading} setHint={setHint} onTextChange={onTextChange} />
      <p className="mt-2 text-xs text-slate-500">{tr('AI fills: title, category, budget, deadline, description')}</p>

      <AiAssistInput left={left} result={result} text={text} loading={loading} onClear={onClear} send={send} />

      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span translate="no" className="notranslate material-symbols-outlined text-lg">info</span>
          <span>{error}</span>
        </div>
      )}

      <AiAssistResult result={result} error={error} filledCount={filledCount} onUndo={onUndo} />
    </div>
  );
}

function AiProviderItem({ p, place }: { place: string; p: any }) {
  return (
    <div className="flex items-center gap-3 mb-3 min-w-0">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={p.avatar ? getImageUrl(p.avatar) : initialsAvatarUrl(p.name, 80)}
        onError={(e) => showInitialsOnError(e, p.name)}
        alt=""
        className="h-10 w-10 rounded-lg object-cover flex-shrink-0"
      />
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-900 truncate">{p.name}</p>
        <p className="text-xs text-slate-400 truncate">
          {place || p.serviceTitle || tr('Service provider')}
          {p.rating ? ` · ★ ${p.rating.toFixed(1)}` : ''}
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════
   3 matching providers (below the form)
   ═══════════════════════════════════════════════════════════ */
export function AiProviders({ result, loading }: { result: AiResult | null; loading: boolean }) {
  if (!loading && !result) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-8">
      <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
        <span translate="no" className="notranslate material-symbols-outlined text-violet-600">groups</span>
        {tr('Suggested providers')}
      </h3>
      <p className="text-sm text-slate-500 mb-5">
        {result?.providersExplainedByAi ? tr('Picked by AI from providers that match your request.') : tr('Providers that match your request.')}
      </p>

      {loading && (
        <div className="grid gap-3 sm:grid-cols-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-36 rounded-xl border border-slate-100 bg-slate-50 animate-pulse" />
          ))}
        </div>
      )}

      {!loading && result && result.providers.length === 0 && (
        <div className="py-6 text-center">
          <span translate="no" className="notranslate material-symbols-outlined text-slate-300 text-3xl mb-2 block">search_off</span>
          <p className="text-sm text-slate-500">{result.providersMessage || tr('No provider matches this request yet.')}</p>
        </div>
      )}

      {!loading && result && result.providers.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          {result.providers.map((p) => {
            const place = [p.city, p.country].filter(Boolean).join(', ');
            return (
              <Link
                key={p.orgId}
                href={`/provider/${p.orgId}`}
                className="flex flex-col rounded-xl border border-slate-200 p-4 hover:border-violet-300 hover:shadow-sm transition-all min-w-0"
              >
                <AiProviderItem p={p} place={place} />
                <p className="text-xs text-slate-600 leading-relaxed flex-1">
                  {p.reason || tr('Matches your category and budget.')}
                </p>
                <span className="mt-3 text-xs font-bold text-violet-600 flex items-center gap-1">
                  {tr('View profile')}{' '}<span translate="no" className="notranslate material-symbols-outlined text-sm">arrow_forward</span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
