import dynamic from 'next/dynamic';
import React from 'react';
import OrderFlowCard from './OrderFlowCard';
import Reveal from './Reveal';
import NetworkLines from './NetworkLines';
import { useReducedMotion } from './useLoop';
import { tr, msg } from '../../i18n';

const Galaxy = dynamic(() => import('./Galaxy'), { ssr: false, loading: () => null });

function InteractiveSectionHeading() {
  return (
    <Reveal className="mx-auto w-full max-w-5xl">
      <OrderFlowCard />
      <ul className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {[msg('4 categories'), msg('AI-assisted job posts'), msg('Quotes expire automatically'), msg('Every order tracked to completion')].map((fact) => (
          <li
            key={fact}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {tr(fact)}
          </li>
        ))}
      </ul>
    </Reveal>
  );
}

/**
 * Partner network — full-bleed WebGL Galaxy (no purple CSS blobs).
 * Neutral veil for text contrast only.
 */
const HomePremiumInteractive: React.FC = () => {
  const reducedMotion = useReducedMotion();

  return (
    <section className="relative isolate min-h-[640px] w-full overflow-hidden py-24 md:min-h-[700px] md:py-32">
      {/* Base tint so transparent starfield reads on white page */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[#f8fafc] dark:bg-[#0f172a]" aria-hidden />

      <div className="absolute inset-0 z-[1] min-h-[600px] w-full">
        <Galaxy
          className="!absolute inset-0 h-full min-h-[600px] w-full"
          mouseRepulsion={!reducedMotion}
          mouseInteraction={!reducedMotion}
          disableAnimation={reducedMotion}
          density={1}
          glowIntensity={0.3}
          saturation={0}
          hueShift={140}
          twinkleIntensity={0.3}
          rotationSpeed={0.1}
          repulsionStrength={2}
          autoCenterRepulsion={0}
          starSpeed={0.5}
          speed={1}
          transparent
        />
      </div>

      {/* Dark mode only: faint indigo network lines between slowly drifting points */}
      <NetworkLines reducedMotion={reducedMotion} />

      {/* Neutral readability layer — no purple / indigo gradients */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-white/75 via-white/55 to-white/80 dark:from-[#0f172a]/30 dark:via-transparent dark:to-[#0f172a]/40"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center md:mb-14">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-slate-600 dark:text-slate-400">
            {tr('Network')}
          </p>
          <h2 className="mb-5 font-sans text-3xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white md:text-4xl lg:text-[2.5rem]">
            {tr('Your partner network, in perspective')}
          </h2>
          <p className="mx-auto max-w-2xl text-base leading-relaxed text-slate-700 dark:text-slate-300 md:text-lg">
            {tr('SME Connect brings providers, buyers, and projects into one cohesive space')}
          </p>
        </div>

        <InteractiveSectionHeading />
      </div>
    </section>
  );
};

export default HomePremiumInteractive;
