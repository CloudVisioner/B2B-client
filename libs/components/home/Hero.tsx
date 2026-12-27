import React from 'react';
import AiDemoCard from './AiDemoCard';
import { tr } from '../../i18n';

interface HeroProps {
  onGetStarted: () => void;
  onWantToHire?: () => void;
  onWantToWork?: () => void;
}

const lift = 'transition duration-300 hover:-translate-y-0.5 active:translate-y-0';

const Hero: React.FC<HeroProps> = ({ onGetStarted, onWantToHire, onWantToWork }) => (
  <section className="relative overflow-hidden bg-transparent px-4 pb-16 pt-32 sm:px-6 lg:px-8 lg:pb-24">
    <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
      <div className="min-w-0 text-left">
        <div className="hero-enter mb-6 inline-flex items-center rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1 dark:border-indigo-800 dark:bg-indigo-900/20">
          <span className="mr-2 h-2 w-2 animate-pulse rounded-full bg-indigo-500"></span>
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">{tr('The Marketplace for Growth')}</span>
        </div>

        <h1 className="hero-enter mb-6 text-5xl font-extrabold leading-[1.1] text-slate-900 [animation-delay:100ms] dark:text-white xl:text-6xl">
          {tr('The B2B Gateway for')}{' '}<br />
          <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            {tr('SME Services')}
          </span>
        </h1>

        <p className="hero-enter mb-10 max-w-xl text-lg font-medium leading-relaxed text-slate-700 [animation-delay:200ms] dark:text-slate-200 md:text-xl">
          {tr('Connect with verified service providers or find your next big project in our secure SME marketplace. Scalable solutions for businesses of all sizes.')}
        </p>

        <div className="hero-enter flex flex-col gap-4 [animation-delay:300ms] sm:flex-row">
          <button
            type="button"
            onClick={onWantToHire || onGetStarted}
            className={`group relative w-full overflow-hidden rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-4 text-base font-bold text-white shadow-xl shadow-indigo-500/30 sm:w-auto ${lift}`}
          >
            <span className="absolute inset-0 bg-gradient-to-r from-indigo-700 to-purple-700 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            <span className="absolute inset-0 translate-x-[-100%] bg-white/20 transition-transform duration-700 group-hover:translate-x-[100%]" />
            <span className="relative z-10">{tr('I want to Hire')}</span>
          </button>
          <button
            type="button"
            onClick={onWantToWork || onGetStarted}
            className={`w-full rounded-full border-2 border-indigo-200 px-8 py-4 text-base font-bold text-indigo-600 hover:bg-indigo-50 hover:shadow-lg dark:border-indigo-800 dark:text-indigo-400 dark:hover:bg-indigo-900/20 sm:w-auto ${lift}`}
          >
            {tr('I want to Work')}
          </button>
        </div>
      </div>

      <div className="hero-enter flex min-w-0 justify-center [animation-delay:350ms] lg:justify-end">
        <AiDemoCard />
      </div>
    </div>
  </section>
);

export default Hero;
