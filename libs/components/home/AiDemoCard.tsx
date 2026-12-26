import React from 'react';
import { Sparkles, Star } from 'lucide-react';
import { useLoop } from './useLoop';

/**
 * Looping demo of the AI request assistant (example data, no network, no video).
 * Every part is shown or hidden from one clock, so the card keeps one height and the page never jumps.
 */
const LOOP_MS = 12000;
const SENTENCE = 'I need a website for my bakery, about $2,000, in 3 weeks.';
const TYPE_START = 500;
const TYPE_END = 3300;
const READ_END = 4800;
const FIELD_STEP = 500;
const PROVIDERS_START = 6500;
const PROVIDER_STEP = 350;

const FIELDS = [
  { label: 'Category', value: 'IT & Software' },
  { label: 'Budget', value: '$2,000' },
  { label: 'Deadline', value: '3 weeks' },
];

const PROVIDERS = [
  { name: 'Nova Web Studio', note: 'Bakery and shop websites', rating: '4.9' },
  { name: 'Brightside Digital', note: 'Fast small-business builds', rating: '4.8' },
  { name: 'CodeCraft Labs', note: 'Online ordering pages', rating: '4.7' },
];

const AiDemoCard: React.FC = () => {
  const t = useLoop(LOOP_MS);
  const typed = Math.max(0, Math.min(1, (t - TYPE_START) / (TYPE_END - TYPE_START)));
  const reading = t >= TYPE_END && t < READ_END;

  return (
    <div
      className="w-full max-w-xl rounded-3xl border border-slate-200/80 bg-white p-5 text-left shadow-[0_20px_50px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-slate-900 sm:p-7"
      role="img"
      aria-label="Example: a buyer describes a website, the AI fills the job form and suggests three providers"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
          <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
          Describe what you need
        </p>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          Example
        </span>
      </div>

      <div className="h-[4.75rem] rounded-xl border border-slate-200 bg-slate-50 p-3 text-base leading-relaxed text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100">
        {SENTENCE.slice(0, Math.round(typed * SENTENCE.length))}
        <span className="ml-0.5 inline-block h-5 w-0.5 translate-y-1 bg-indigo-600 dark:bg-indigo-400" />
      </div>

      <div className={`flex h-9 items-center gap-2 text-sm font-semibold text-indigo-600 transition-opacity dark:text-indigo-400 ${reading ? 'opacity-100' : 'opacity-0'}`}>
        AI is reading
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-current" style={{ animationDelay: `${i * 150}ms` }} />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {FIELDS.map((f, i) => {
          const on = t >= READ_END + i * FIELD_STEP;
          return (
            <div
              key={f.label}
              className={`rounded-xl border px-2.5 py-2 transition-colors duration-500 sm:px-3 ${
                on ? 'border-indigo-300 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950' : 'border-slate-200 dark:border-slate-700'
              }`}
            >
              <p className="text-xs text-slate-500 dark:text-slate-400">{f.label}</p>
              <p className={`h-5 truncate text-[13px] font-bold text-slate-900 transition-opacity duration-500 dark:text-white sm:text-sm ${on ? 'opacity-100' : 'opacity-0'}`}>
                {f.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-4 space-y-2">
        {PROVIDERS.map((p, i) => {
          const on = t >= PROVIDERS_START + i * PROVIDER_STEP;
          return (
            <div
              key={p.name}
              className={`flex items-center gap-3 rounded-xl border border-slate-200 px-3 py-2.5 transition duration-500 dark:border-slate-700 ${
                on ? 'translate-x-0 opacity-100' : 'translate-x-6 opacity-0'
              }`}
            >
              <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-sm font-bold text-white">
                {p.name[0]}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">{p.name}</p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{p.note}</p>
              </div>
              <span className="flex items-center gap-1 text-sm font-bold text-slate-900 dark:text-white">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                {p.rating}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AiDemoCard;
