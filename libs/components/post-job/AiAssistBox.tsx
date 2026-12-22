import React from 'react';
import Link from 'next/link';
import { getImageUrl } from '@/config/urls';
import { initialsAvatarUrl, showInitialsOnError } from '@/libs/utils/initialsAvatar';

export const AI_MAX_CHARS = 1000;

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
  loading: boolean;
  error: string | null;
  result: AiResult | null;
  filledCount: number;
}

/** "Describe what you need" box at the top of the post-job page. AI only suggests: the buyer posts. */
export function AiAssistBox({ text, onTextChange, onSubmit, onClear, loading, error, result, filledCount }: BoxProps) {
  const left = AI_MAX_CHARS - text.length;
  const canSend = !loading && text.trim().length > 0;

  return (
    <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-200 rounded-xl p-5 sm:p-8">
      <h3 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
        <span className="material-symbols-outlined text-violet-600">auto_awesome</span>
        Describe what you need
      </h3>
      <p className="text-sm text-slate-600 mb-4">
        Write one or a few sentences. AI fills the form for you. You can change everything, and nothing is posted until you click Post.
      </p>

      <textarea
        value={text}
        onChange={(e) => onTextChange(e.target.value.slice(0, AI_MAX_CHARS))}
        onKeyDown={(e) => {
          if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && canSend) onSubmit();
        }}
        rows={4}
        disabled={loading}
        aria-label="Describe what you need"
        placeholder="e.g. I need a website for my bakery in Berlin with online orders. Budget around 3000 dollars, ready by the end of March."
        className="w-full border border-violet-200 rounded-lg px-4 py-3 text-sm text-slate-900 bg-white focus:ring-violet-400 focus:border-violet-400 placeholder:text-slate-400 disabled:opacity-60"
      />

      <div className="mt-3 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
        <span className={`text-xs ${left < 100 ? 'text-amber-600' : 'text-slate-400'}`}>{left} characters left</span>
        <div className="flex items-center gap-2">
          {(result || text) && !loading && (
            <button
              type="button"
              onClick={onClear}
              className="px-4 py-2.5 rounded-lg text-sm font-bold text-slate-500 hover:bg-white/70 transition-colors"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={onSubmit}
            disabled={!canSend}
            className="flex-1 sm:flex-none bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <span className="material-symbols-outlined text-lg animate-spin">progress_activity</span>
                Reading your request...
              </>
            ) : (
              <>
                <span className="material-symbols-outlined text-lg">auto_awesome</span>
                {result ? 'Fill again' : 'Fill with AI'}
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span className="material-symbols-outlined text-lg">info</span>
          <span>{error}</span>
        </div>
      )}

      {result && !error && (
        <div className="mt-4 space-y-3" aria-live="polite">
          <div className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <span className="material-symbols-outlined text-lg">check_circle</span>
            <span>
              {filledCount > 0
                ? `AI filled ${filledCount} field${filledCount === 1 ? '' : 's'} (highlighted below). Please check them and edit anything you like.`
                : 'AI could not find details to fill in yet. Add more detail and try again, or fill the form yourself.'}
            </span>
          </div>

          {result.questions.length > 0 && (
            <div className="rounded-lg border border-violet-200 bg-white px-4 py-3">
              <p className="text-xs font-bold text-violet-700 uppercase tracking-wider mb-2">To fill the rest, tell us</p>
              <ul className="space-y-1.5">
                {result.questions.map((q) => (
                  <li key={q} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="material-symbols-outlined text-base text-violet-500">help</span>
                    {q}
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-400 mt-2">Answer in the box above and click &quot;Fill again&quot;. Or fill these fields yourself.</p>
            </div>
          )}
        </div>
      )}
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
        <span className="material-symbols-outlined text-violet-600">groups</span>
        Suggested providers
      </h3>
      <p className="text-sm text-slate-500 mb-5">
        {result?.providersExplainedByAi ? 'Picked by AI from providers that match your request.' : 'Providers that match your request.'}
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
          <span className="material-symbols-outlined text-slate-300 text-3xl mb-2 block">search_off</span>
          <p className="text-sm text-slate-500">{result.providersMessage || 'No provider matches this request yet.'}</p>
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
                      {place || p.serviceTitle || 'Service provider'}
                      {p.rating ? ` · ★ ${p.rating.toFixed(1)}` : ''}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed flex-1">
                  {p.reason || 'Matches your category and budget.'}
                </p>
                <span className="mt-3 text-xs font-bold text-violet-600 flex items-center gap-1">
                  View profile <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
