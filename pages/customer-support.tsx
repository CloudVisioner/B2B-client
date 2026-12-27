import React, { useMemo, useRef, useState } from 'react';
import Head from 'next/head';
import { useMutation, useQuery } from '@apollo/client';
import { CheckCircle, ChevronDown, HelpCircle, Mail, MessageCircle, Search, Send, Sparkles } from 'lucide-react';
import Footer from '../libs/components/layout/Footer';
import { GET_CS_CENTER_CONTENT } from '../apollo/admin/query';
import { CREATE_SUPPORT_REQUEST } from '../apollo/user/mutation';
import { PAGE_CONTAINER } from '../libs/components/articles/articleDisplay';
import { tr, msg } from '../libs/i18n';
import { localFaq } from '../libs/components/articles/articleDisplay';

const SUPPORT_EMAIL = 'support@smeconnect.pro';
const TOPICS = [msg('Buying'), msg('Providing'), msg('Account'), msg('Something is broken'), msg('Other')];
const CATEGORY_ORDER = [msg('Buyers'), msg('Providers'), msg('Account & safety')];

interface Faq {
  _id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
}

const fieldCls =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white';

/** A soft purple picture made of shapes: a help bubble, a chat bubble and a mail card. No photo needed. */
const SupportIllustration: React.FC = () => (
  <div
    aria-hidden="true"
    className="relative mx-auto hidden aspect-[5/4] w-full max-w-[460px] overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 dark:from-indigo-500/20 dark:via-purple-500/15 dark:to-pink-500/10 lg:block"
  >
    <div className="absolute -left-10 -top-10 h-44 w-44 rounded-full bg-indigo-300/40 blur-2xl dark:bg-indigo-400/20" />
    <div className="absolute -bottom-12 -right-8 h-52 w-52 rounded-full bg-pink-300/40 blur-2xl dark:bg-pink-400/15" />
    <div className="support-float absolute left-[10%] top-[14%] flex items-center gap-3 rounded-2xl bg-[#ffffff] px-5 py-4 shadow-lg shadow-indigo-500/10 dark:!bg-slate-800">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-white">
        <HelpCircle className="h-6 w-6" />
      </span>
      <span>
        <span className="block h-2.5 w-28 rounded-full bg-slate-200 dark:bg-slate-600" />
        <span className="mt-2 block h-2.5 w-20 rounded-full bg-slate-100 dark:bg-slate-700" />
      </span>
    </div>
    <div className="support-float-slow absolute right-[8%] top-[40%] flex items-center gap-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 px-5 py-4 text-white shadow-lg shadow-purple-500/20">
      <MessageCircle className="h-6 w-6" />
      <span>
        <span className="block h-2.5 w-24 rounded-full bg-white/70" />
        <span className="mt-2 block h-2.5 w-16 rounded-full bg-white/40" />
      </span>
    </div>
    <div className="support-float absolute bottom-[12%] left-[16%] flex items-center gap-3 rounded-2xl bg-[#ffffff] px-5 py-4 shadow-lg shadow-indigo-500/10 dark:!bg-slate-800">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-100 text-purple-600 dark:bg-purple-500/20 dark:text-purple-300">
        <Mail className="h-6 w-6" />
      </span>
      <span>
        <span className="block h-2.5 w-24 rounded-full bg-slate-200 dark:bg-slate-600" />
        <span className="mt-2 block h-2.5 w-14 rounded-full bg-slate-100 dark:bg-slate-700" />
      </span>
    </div>
    <style jsx global>{`
      .support-float {
        animation: support-float 6s ease-in-out infinite;
      }
      .support-float-slow {
        animation: support-float 8s ease-in-out infinite reverse;
      }
      @keyframes support-float {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-8px); }
      }
      @media (prefers-reduced-motion: reduce) {
        .support-float, .support-float-slow { animation: none; }
      }
    `}</style>
  </div>
);

export default function CustomerSupportPage() {
  const faqRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(msg('All'));
  const [open, setOpen] = useState<string | null>(null);

  // Contact form
  const [form, setForm] = useState({ name: '', email: '', topic: TOPICS[0], message: '' });
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState(false);
  const [sendRequest, { loading: sending }] = useMutation(CREATE_SUPPORT_REQUEST);

  const { data, loading: faqLoading, error: faqError } = useQuery(GET_CS_CENTER_CONTENT, {
    fetchPolicy: 'cache-and-network',
    errorPolicy: 'all',
  });
  const faqs: Faq[] = useMemo(
    () => (data?.getCSCenterContent?.faqs || []).map((f: Faq) => localFaq(f)).sort((a: Faq, b: Faq) => (a.order || 0) - (b.order || 0)),
    [data],
  );

  const categories = useMemo(() => {
    const found = Array.from(new Set(faqs.map((f) => f.category).filter(Boolean)));
    const known = CATEGORY_ORDER.filter((c) => found.includes(c));
    return [msg('All'), ...known, ...found.filter((c) => !CATEGORY_ORDER.includes(c))];
  }, [faqs]);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = faqs.filter(
    (f) =>
      (category === 'All' || f.category === category) &&
      words.every((w) => `${f.question} ${f.answer}`.toLowerCase().includes(w)),
  );

  const openAssistant = () => (window as any).chatbase?.('open');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!form.name.trim()) return setFormError(tr('Please enter your name.'));
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setFormError(tr('Please enter a valid email address.'));
    if (form.message.trim().length < 10) return setFormError(tr('Please write at least a few words (10 characters) in your message.'));
    try {
      await sendRequest({ variables: { input: { ...form, name: form.name.trim(), email: form.email.trim(), message: form.message.trim() } } });
      setSent(true);
      setForm({ name: '', email: '', topic: TOPICS[0], message: '' });
    } catch (err: any) {
      const text = String(err?.message || '');
      setFormError(
        /several messages|too many/i.test(text)
          ? tr('You sent several messages already. Please try again in an hour, or write to us by email.')
          : tr('We could not send your message. Please try again, or write to {SUPPORT_EMAIL}.', { SUPPORT_EMAIL: SUPPORT_EMAIL }),
      );
    }
  };

  const chip = (on: boolean) =>
    `rounded-full border px-4 py-2 text-base font-semibold transition-all ${
      on
        ? 'border-indigo-600 bg-indigo-600 text-white shadow-sm'
        : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:text-indigo-300'
    }`;
  const cardCls =
    'flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-indigo-500 hover:shadow-xl dark:border-slate-700 dark:bg-slate-800 motion-reduce:transition-none motion-reduce:hover:translate-y-0';
  const iconCls = 'mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-300';

  return (
    <div className="app-container">
      <Head>
        <title>{tr('Support | SME Connect')}</title>
      </Head>
      <main className="main-content min-h-screen bg-slate-50 dark:bg-slate-900">
        <div className={`${PAGE_CONTAINER} space-y-20 pb-24 pt-32 sm:pt-36`}>
          {/* Hero */}
          <section className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-base font-bold text-indigo-600 dark:text-indigo-400">{tr('Support')}</p>
              <h1 className="mb-4 text-4xl font-bold text-slate-900 dark:text-white sm:text-5xl">{tr('How can we help?')}</h1>
              <p className="mb-8 max-w-xl text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                {tr('Search the answers to common questions, or contact us if you cannot find what you need.')}
              </p>
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  faqRef.current?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
                }}
                className="relative max-w-xl"
              >
                <Search className="pointer-events-none absolute left-5 top-1/2 h-6 w-6 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setOpen(null);
                  }}
                  placeholder={tr('Search the FAQs')}
                  aria-label={tr('Search the FAQs')}
                  className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-14 pr-5 text-lg text-slate-900 shadow-sm placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </form>
              {query.trim() && (
                <p className="mt-3 text-base text-slate-500 dark:text-slate-400" aria-live="polite">{tr('{count} {value} found below', { count: shown.length, value: shown.length === 1 ? tr('answer') : tr('answers') })}</p>
              )}
            </div>
            <SupportIllustration />
          </section>

          {/* Contact options */}
          <section aria-labelledby="contact-title">
            <h2 id="contact-title" className="mb-8 text-3xl font-bold text-slate-900 dark:text-white">
              {tr('Contact us')}
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <a href={`mailto:${SUPPORT_EMAIL}`} className={cardCls}>
                <span className={iconCls}>
                  <Mail className="h-6 w-6" />
                </span>
                <h3 className="mb-1 text-xl font-bold text-slate-900 dark:text-white">{tr('Email')}</h3>
                <p className="mb-4 text-base font-semibold text-indigo-600 dark:text-indigo-300">{SUPPORT_EMAIL}</p>
                <p className="mt-auto text-base text-slate-600 dark:text-slate-300">{tr('We reply within 1–2 business days.')}</p>
              </a>
              <button type="button" onClick={openAssistant} className={`${cardCls} text-left`}>
                <span className={iconCls}>
                  <MessageCircle className="h-6 w-6" />
                </span>
                <h3 className="mb-1 text-xl font-bold text-slate-900 dark:text-white">{tr('Chat')}</h3>
                <p className="mb-4 text-base font-semibold text-indigo-600 dark:text-indigo-300">{tr('Open the chat window')}</p>
                <p className="mt-auto text-base text-slate-600 dark:text-slate-300">{tr('Ask our assistant a quick question.')}</p>
              </button>
              <a href="#contact-form" className={cardCls}>
                <span className={iconCls}>
                  <Send className="h-6 w-6" />
                </span>
                <h3 className="mb-1 text-xl font-bold text-slate-900 dark:text-white">{tr('Contact form')}</h3>
                <p className="mb-4 text-base font-semibold text-indigo-600 dark:text-indigo-300">{tr('Write to us below')}</p>
                <p className="mt-auto text-base text-slate-600 dark:text-slate-300">{tr('Your message goes straight to our team.')}</p>
              </a>
            </div>
          </section>

          {/* FAQs */}
          <section ref={faqRef} id="faq" className="scroll-mt-28" aria-labelledby="faq-title">
            <h2 id="faq-title" className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">
              {tr('Frequently asked questions')}
            </h2>
            <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={tr('Filter by category')}>
              {categories.map((c) => (
                <button key={c} type="button" aria-pressed={category === c} onClick={() => { setCategory(c); setOpen(null); }} className={chip(category === c)}>
                  {tr(c)}
                </button>
              ))}
            </div>

            {faqLoading && faqs.length === 0 ? (
              <p className="py-12 text-center text-lg text-slate-500 dark:text-slate-400">{tr('Loading answers...')}</p>
            ) : faqError && faqs.length === 0 ? (
              <p className="py-12 text-center text-lg text-slate-600 dark:text-slate-300">
                {tr('We could not load the answers. Please try again, or write to us below.')}
              </p>
            ) : shown.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-800">
                <p className="mb-2 text-xl font-bold text-slate-900 dark:text-white">{tr('No answers match')}</p>
                <p className="mb-5 text-base text-slate-600 dark:text-slate-300">{tr('Try different words, or send us your question.')}</p>
                <button
                  type="button"
                  onClick={() => { setQuery(''); setCategory(msg('All')); }}
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-base font-semibold text-white hover:bg-indigo-700"
                >
                  {tr('Clear search')}
                </button>
              </div>
            ) : (
              <div className="max-w-4xl space-y-3">
                {shown.map((f) => {
                  const isOpen = open === f._id || (words.length > 0 && shown.length === 1);
                  return (
                    <div
                      key={f._id}
                      className={`rounded-2xl border bg-white transition-colors dark:bg-slate-800 ${
                        isOpen ? 'border-indigo-400' : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-${f._id}`}
                        onClick={() => setOpen(isOpen ? null : f._id)}
                        className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                      >
                        <span>
                          <span className="mb-1 block text-sm font-semibold text-indigo-600 dark:text-indigo-300">{f.category}</span>
                          <span className="block text-lg font-bold text-slate-900 dark:text-white">{f.question}</span>
                        </span>
                        <ChevronDown className={`h-6 w-6 shrink-0 text-slate-400 transition-transform duration-300 motion-reduce:transition-none ${isOpen ? 'rotate-180 text-indigo-600' : ''}`} />
                      </button>
                      <div
                        id={`faq-${f._id}`}
                        role="region"
                        className={`grid transition-all duration-300 motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                      >
                        <div className="overflow-hidden">
                          <p className="px-6 pb-6 text-lg leading-relaxed text-slate-600 dark:text-slate-300">{f.answer}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Contact form */}
          <section id="contact-form" className="scroll-mt-28" aria-labelledby="form-title">
            <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
              <div>
                <h2 id="form-title" className="mb-3 text-3xl font-bold text-slate-900 dark:text-white">
                  {tr('Send us a message')}
                </h2>
                <p className="mb-4 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                  {tr('Tell us what you need. The more detail you give, the faster we can help. We reply within 1–2 business days.')}
                </p>
                <p className="flex items-start gap-2 text-base text-slate-500 dark:text-slate-400">
                  <Sparkles className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                  {tr('Please do not send passwords or payment details.')}
                </p>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800 sm:p-8">
                {sent ? (
                  <div className="py-8 text-center" role="status">
                    <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
                      <CheckCircle className="h-8 w-8" />
                    </span>
                    <h3 className="mb-2 text-2xl font-bold text-slate-900 dark:text-white">{tr('Thank you, we got your message')}</h3>
                    <p className="mb-6 text-lg text-slate-600 dark:text-slate-300">{tr('We will reply by email within 1–2 business days.')}</p>
                    <button type="button" onClick={() => setSent(false)} className="rounded-xl border border-slate-300 px-5 py-2.5 text-base font-semibold text-slate-700 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-600 dark:text-slate-200">
                      {tr('Send another message')}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submit} noValidate className="space-y-5">
                    <div className="grid gap-5 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-2 block text-base font-semibold text-slate-700 dark:text-slate-200">{tr('Name')}</span>
                        <input className={fieldCls} value={form.name} maxLength={100} autoComplete="name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
                      </label>
                      <label className="block">
                        <span className="mb-2 block text-base font-semibold text-slate-700 dark:text-slate-200">{tr('Email')}</span>
                        <input className={fieldCls} type="email" value={form.email} maxLength={200} autoComplete="email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
                      </label>
                    </div>
                    <label className="block">
                      <span className="mb-2 block text-base font-semibold text-slate-700 dark:text-slate-200">{tr('Topic')}</span>
                      <select className={fieldCls} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
                        {TOPICS.map((t) => (
                          <option key={t} value={t}>
                            {tr(t)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="mb-2 flex justify-between text-base font-semibold text-slate-700 dark:text-slate-200">
                        {tr('Message')}
                        <span className="font-normal text-slate-400">{form.message.length}/2000</span>
                      </span>
                      <textarea className={`${fieldCls} min-h-[160px] resize-y`} value={form.message} maxLength={2000} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                    </label>
                    {formError && (
                      <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-base text-red-700 dark:bg-red-500/10 dark:text-red-300">
                        {formError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3.5 text-base font-bold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {sending ? tr('Sending...') : tr('Send message')}
                      {!sending && <Send className="h-4 w-4" />}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
