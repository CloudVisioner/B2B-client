import React from 'react';
import AiDemoCard from './AiDemoCard';
import { tr } from '../../i18n';

type HeroProps =
  { onGetStarted: () => void; onWantToHire?: () => void; onWantToWork?: () => void };

const lift = 'transition duration-300 hover:-translate-y-0.5 active:translate-y-0';

const Hero: React.FC<HeroProps> = ({ onGetStarted, onWantToHire, onWantToWork }) => (
  <section className="relative overflow-hidden bg-transparent px-4 pb-16 pt-32 sm:px-6 lg:px-8 lg:pb-24">
    <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
      <div className="min-w-0 text-left">
        <div className="hero-enter mb-6 inline-flex items-center rounded-full bg-[#ffffff]/90 px-3 py-1">
          <span className="mr-2 h-2 w-2 animate-pulse rounded-full bg-indigo-500"></span>
          <span className="text-xs font-bold uppercase tracking-widest text-indigo-700">{tr('The Marketplace for Growth')}</span>
        </div>

        <h1 className="hero-enter mb-6 text-5xl font-extrabold leading-[1.1] text-[#ffffff] drop-shadow [animation-delay:100ms] xl:text-6xl">
          {tr('The B2B Gateway for')}{' '}<br />
          <span className="bg-gradient-to-r from-indigo-300 via-purple-300 to-pink-300 bg-clip-text text-transparent">
            {tr('SME Services')}
          </span>
        </h1>

        <p className="hero-enter mb-10 max-w-xl text-lg font-medium leading-relaxed text-[#ffffff] drop-shadow [animation-delay:200ms] md:text-xl">
          {tr('Find a service provider for your business, or find your next project.')}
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
            className={`w-full rounded-full border-2 border-[#ffffff] bg-[#ffffff]/95 px-8 py-4 text-base font-bold text-indigo-700 hover:bg-[#ffffff] hover:shadow-lg sm:w-auto ${lift}`}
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
