import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { useReducedMotion } from '../home/useLoop';
import { tr, msg } from '../../i18n';

const STEPS = [
  { label: msg('Request'), text: msg('A buyer posts a job: title, description, category, budget and deadline.') },
  { label: msg('AI fills the form'), text: msg('The buyer describes the job in plain words and Gemini suggests the form fields. The buyer checks them first.') },
  { label: msg('Matching'), text: msg('We pick up to 3 matching providers from our own database. The AI only explains why they fit.') },
  { label: msg('Quotes'), text: msg('Providers send a quote with a message, an amount and a valid-until date. Old quotes expire by themselves.') },
  { label: msg('Accept'), text: msg('The buyer accepts one quote. The other waiting quotes are rejected.') },
  { label: msg('Order tracked'), text: msg('An order is created and moves step by step: New, In progress, Delivered.') },
  { label: msg('Completed'), text: msg('The buyer confirms the delivery. The order and the job are marked completed.') },
];
const LAST = STEPS.length - 1;

const STEP_MS = 1800; // time on each step
const LINE_MS = 600; // a line fills in this time
const HOLD_MS = 2000; // rest after "Completed"
const RESUME_MS = 3000; function FlowMobileSteps() {
  return (
    <style jsx global>{`
      .flow-dot {
        position: absolute;
        left: 50%;
        top: 0;
        width: 14px;
        height: 14px;
        margin: -7px 0 0 -7px;
        border-radius: 9999px;
        background: #fff;
        box-shadow: 0 0 12px 4px rgba(168, 85, 247, 0.8);
        animation: flow-dot-y ${LINE_MS}ms ease-out forwards;
        pointer-events: none;
      }
      @media (min-width: 1024px) {
        .flow-dot {
          left: 0;
          top: 50%;
          margin: -7px 0 0 -7px;
          animation-name: flow-dot-x;
        }
      }
      @keyframes flow-dot-y {
        0% { top: 0; opacity: 1; }
        85% { opacity: 1; }
        100% { top: 100%; opacity: 0; }
      }
      @keyframes flow-dot-x {
        0% { left: 0; opacity: 1; }
        85% { opacity: 1; }
        100% { left: 100%; opacity: 0; }
      }
      .flow-fade {
        animation: flow-fade 450ms ease-out;
      }
      @keyframes flow-fade {
        from { opacity: 0; transform: translateY(4px); }
        to { opacity: 1; transform: none; }
      }
      @media (prefers-reduced-motion: reduce) {
        .flow-dot, .flow-fade { animation: none; }
      }
    `}</style>
  );
}

type FlowDesktopStepsProps = { reduced: boolean; cur: number; onEnter: (i: number) => void; onLeave: () => void; pick: (i: number) => void; onTap: (i: number) => void };

function FlowDesktopSteps({ reduced, cur, onEnter, onLeave, pick, onTap }: FlowDesktopStepsProps) {
  return (
    <div className="flex flex-col items-center lg:flex-row lg:items-center lg:justify-between">
      {STEPS.map((step, i) => {
        const done = reduced ? true : i < cur;
        const current = !reduced && i === cur;
        return (
          <React.Fragment key={step.label}>
            <button
              type="button"
              onMouseEnter={() => onEnter(i)}
              onMouseLeave={onLeave}
              onFocus={() => pick(i)}
              onBlur={onLeave}
              onClick={() => onTap(i)}
              aria-describedby="flow-explanation"
              aria-current={current ? 'step' : undefined}
              className={`relative flex h-[84px] w-[260px] shrink-0 items-center justify-center rounded-2xl border px-3 text-center transition-all duration-500 lg:w-[116px] ${
                current
                  ? 'scale-105 border-transparent bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 text-white shadow-[0_0_28px_rgba(139,92,246,0.45)]'
                  : done
                    ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-200'
                    : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {done && (
                <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white">
                  <Check className="h-3 w-3" strokeWidth={3} />
                </span>
              )}
              <span className="line-clamp-2 text-base font-bold leading-snug">{tr(step.label)}</span>
            </button>

            {i < LAST && (
              <div
                aria-hidden="true"
                className="relative h-10 w-1 shrink-0 rounded bg-slate-200 dark:bg-slate-700 lg:h-1 lg:w-auto lg:flex-1"
              >
                {/* the gradient fill grows from the first box toward the next one */}
                <div
                  className={`absolute inset-0 origin-top rounded bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-transform ease-out motion-reduce:transition-none lg:origin-left ${
                    (reduced ? true : cur > i) ? 'scale-x-100 scale-y-100' : 'scale-y-0 lg:scale-y-100 lg:scale-x-0'
                  }`}
                  style={{ transitionDuration: `${LINE_MS}ms` }}
                />
                {/* glowing dot that travels while the line fills (restarts through the key) */}
                {!reduced && cur === i + 1 && <span key={`dot-${i}-${cur}`} className="flow-dot" />}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

function useFlowPlayback({ reduced }: { reduced: boolean }) {
  const [cur, setCur] = useState(0);
  const [paused, setPaused] = useState(false);
  const [picked, setPicked] = useState<number | null>(null); // only used with reduced motion (description only)
  const resumeTimer = useRef<number | null>(null);
  const hovering = useRef(false);

  // The loop: one timer at a time, restarted whenever the step or the pause state changes
  useEffect(() => {
    if (reduced || paused) return;
    let delay = STEP_MS;
    let next = cur + 1;
    if (cur === LAST) {
      delay = HOLD_MS;
      next = -1;
    } else if (cur === -1) {
      delay = LINE_MS + 100; // let the lines drain first
      next = 0;
    }
    const id = window.setTimeout(() => setCur(next), delay);
    return () => window.clearTimeout(id);
  }, [cur, paused, reduced]);

  useEffect(
    () => () => {
      if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    },
    [],
  );

  const startResumeTimer = useCallback(() => {
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => {
      if (!hovering.current) setPaused(false);
    }, RESUME_MS);
  }, []);

  const pick = (i: number) => {
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    if (reduced) {
      setPicked(i);
      return;
    }
    setPaused(true);
    setCur(i);
  };

  return { hovering, pick, setPicked, startResumeTimer, picked, cur };
}

// loop resumes this long after the mouse leaves

/**
 * cur = the current step (0..6). -1 is the short "reset" moment where everything is upcoming again.
 * Done steps are light purple, the current step has the gradient, lines fill when we move on.
 */
const FlowDiagram: React.FC = () => {
  const reduced = useReducedMotion();
  const { hovering, pick, setPicked, startResumeTimer, picked, cur } = useFlowPlayback({ reduced });
  const onEnter = (i: number) => {
    hovering.current = true;
    pick(i);
  };
  const onLeave = () => {
    hovering.current = false;
    if (reduced) {
      setPicked(null);
      return;
    }
    startResumeTimer();
  };
  const onTap = (i: number) => {
    pick(i);
    if (!reduced) startResumeTimer(); // touch screens have no "mouse leave"
  };

  const textIndex = reduced ? picked ?? LAST : Math.max(cur, 0);

  return (
    <div>
      <FlowDesktopSteps reduced={reduced} cur={cur} onEnter={onEnter} onLeave={onLeave} pick={pick} onTap={onTap} />

      <div
        id="flow-explanation"
        aria-live="polite"
        className="mt-10 min-h-[5.5rem] rounded-2xl border border-slate-200 bg-white px-5 py-4 text-lg leading-relaxed text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        <p key={textIndex} className={reduced ? '' : 'flow-fade'}>
          <span className="font-bold text-indigo-600 dark:text-indigo-400">{tr(STEPS[textIndex].label)}: </span>
          {tr(STEPS[textIndex].text)}
        </p>
      </div>

      <FlowMobileSteps />
    </div>
  );
};

export default FlowDiagram;
