import React from 'react';
import Head from 'next/head';
import Footer from '../../libs/components/layout/Footer';
import Reveal from '../../libs/components/home/Reveal';
import FlowDiagram from '../../libs/components/about/FlowDiagram';
import ArchitectureDiagram from '../../libs/components/about/ArchitectureDiagram';
import { AboutBanner } from '../../libs/components/common/pageBanners';
import { tr, msg } from '../../libs/i18n';

// Facts come from the code and from docs/ai-eval.md. Nothing here is a marketing number.
const FACTS = [
  { value: '4', label: msg('Categories'), note: msg('IT & Software, Business, Marketing & Sales, Design & Creative') },
  { value: '3', label: msg('User roles'), note: msg('Buyer, provider and admin') },
  { value: '5', label: msg('Order stages'), note: msg('New, In progress, Delivered, Completed, Cancelled') },
  { value: '98.0%', label: msg('AI field accuracy'), note: msg('201 of 205 checks on 30 test requests (gemini-2.5-flash)') },
];

const SectionTitle: React.FC<{ title: string; text: string }> = ({ title, text }) => (
  <div className="mb-10 max-w-3xl">
    <h2 className="mb-3 text-3xl font-bold text-slate-900 dark:text-white sm:text-4xl">{title}</h2>
    <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">{text}</p>
  </div>
);

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 transition-colors dark:bg-slate-800">
      <Head>
        <title>{tr('About Us | SME Connect')}</title>
      </Head>

      <div className="pt-20">
        <AboutBanner container="mx-auto w-full max-w-6xl px-4" />
      </div>

      <main className="mx-auto max-w-6xl space-y-24 px-4 pb-20 pt-12 sm:pt-16">
        {/* 1. Hero */}
        <section>
          <p className="mb-4 text-base font-bold text-indigo-600 dark:text-indigo-400">{tr('About SME Connect')}</p>
          <h2 className="mb-6 max-w-4xl text-4xl font-bold leading-tight text-slate-900 dark:text-white sm:text-6xl">
            {tr('Hiring a provider should be')}{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-transparent">{tr('simple.')}</span>
          </h2>
          <p className="max-w-3xl text-xl leading-relaxed text-slate-600 dark:text-slate-300">
            {tr('A small business that needs a designer, a developer or a marketer often does not know who to trust. Offers arrive in emails and chats, answers take days, and nobody knows where the work stands. SME Connect puts the job, the quotes and the order in one place, so the buyer can compare clearly and both sides can see the progress.')}
          </p>
        </section>

        {/* 2. Flow */}
        <section>
          <Reveal>
            <SectionTitle
              title={tr('How a job moves through the platform')}
              text={tr('From the first request to a finished order. Hover or tap a step to read what happens.')}
            />
            <FlowDiagram />
          </Reveal>
        </section>

        {/* 3. Architecture */}
        <section>
          <Reveal>
            <SectionTitle
              title={tr('How it is built')}
              text={tr('Hover or tap a box to see what it does and what it is connected to.')}
            />
            <ArchitectureDiagram />
          </Reveal>
        </section>

        {/* 4. Facts */}
        <section>
          <Reveal>
            <SectionTitle title={tr('Facts')} text={tr('Taken from the code and from our own AI test, not from marketing.')} />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {FACTS.map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-1 hover:border-indigo-400 hover:shadow-lg dark:border-slate-700 dark:bg-slate-800 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <p className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 bg-clip-text text-5xl font-bold text-transparent">
                    {fact.value}
                  </p>
                  <p className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{tr(fact.label)}</p>
                  <p className="mt-1 text-base leading-relaxed text-slate-500 dark:text-slate-400">{tr(fact.note)}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </section>

        {/* 5. Who built it */}
        <section>
          <Reveal>
            <div className="rounded-3xl border border-slate-200 bg-white p-8 dark:border-slate-700 dark:bg-slate-800 sm:p-10">
              <h2 className="mb-4 text-3xl font-bold text-slate-900 dark:text-white">{tr('Who built it')}</h2>
              <p className="max-w-3xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                {tr('SME Connect is a portfolio project built by one developer, from end to end: the Next.js website, the NestJS GraphQL API, the MongoDB data, the AI request assistant and the deployment setup. It is a demo, so the providers you see are sample data.')}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href="https://github.com/CloudVisioner"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-xl bg-indigo-600 px-5 py-3 text-base font-bold text-white transition-colors hover:bg-indigo-700"
                >
                  {tr('GitHub profile')}
                </a>
                <a
                  href="https://github.com/CloudVisioner/B2B-client"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-xl border border-slate-300 px-5 py-3 text-base font-semibold text-slate-700 transition-colors hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-600 dark:text-slate-200"
                >
                  {tr('Frontend code')}
                </a>
                <a
                  href="https://github.com/CloudVisioner/Service-Marketplace"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center rounded-xl border border-slate-300 px-5 py-3 text-base font-semibold text-slate-700 transition-colors hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-600 dark:text-slate-200"
                >
                  {tr('Backend code')}
                </a>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
