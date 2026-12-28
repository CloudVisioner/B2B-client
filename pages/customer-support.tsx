import React, { useRef, useState } from 'react';
import Head from 'next/head';
import { useMutation } from '@apollo/client';
import { CheckCircle, ChevronDown, Mail, MessageCircle, Search, Send, Sparkles } from 'lucide-react';
import Footer from '../libs/components/layout/Footer';
import { SupportBanner } from '../libs/components/common/pageBannerPresets';
import { CREATE_SUPPORT_REQUEST } from '../apollo/user/mutation';
import { PAGE_CONTAINER } from '../libs/components/articles/articleDisplay';
import { tr, msg } from '../libs/i18n';
import { FAQ } from '../libs/content/faq';

const SUPPORT_EMAIL = 'support@smeconnect.pro';
const TOPICS = [msg('Buying'), msg('Providing'), msg('Account'), msg('Something is broken'), msg('Other')];
const fieldCls =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white';

function CustomerSupportContactOptions({ cardCls, iconCls, openAssistant }: Record<'cardCls' | 'iconCls' | 'openAssistant', any>) {
  return (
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
  );
}

type CustomerSupportFaqsProps = { open: string | null; words: string[]; count: number; setOpen: React.Dispatch<React.SetStateAction<string | null>>; groups: any };

function CustomerSupportFaqs({ groups, open, words, count, setOpen }: CustomerSupportFaqsProps) {
  return (
    <div className="max-w-4xl space-y-10">
      {groups.map((group) => (
        <div key={group.id} className="space-y-3">
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">{tr(group.title)}</h3>
          {group.items.map((f) => {
            const isOpen = open === f.id || (words.length > 0 && count === 1);
            return (
              <div
                key={f.id}
                data-testid="faq-item"
                className={`rounded-2xl border bg-white transition-colors dark:bg-slate-800 ${
                  isOpen ? 'border-indigo-400' : 'border-slate-200 dark:border-slate-700'
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-${f.id}`}
                  onClick={() => setOpen(isOpen ? null : f.id)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left"
                >
                  <span className="text-lg font-bold text-slate-900 dark:text-white">{tr(f.q)}</span>
                  <ChevronDown className={`h-6 w-6 shrink-0 text-slate-400 transition-transform duration-300 motion-reduce:transition-none ${isOpen ? 'rotate-180 text-indigo-600' : ''}`} />
                </button>
                <div
                  id={`faq-${f.id}`}
                  role="region"
                  className={`grid transition-all duration-300 motion-reduce:transition-none ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}
                >
                  <div className={`overflow-hidden ${isOpen ? '' : 'invisible'}`}>
                    <p className="px-6 pb-6 text-lg leading-relaxed text-slate-600 dark:text-slate-300">{tr(f.a)}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function CustomerSupportContactFields({ submit, form, setForm, formError, sending }: Record<'submit' | 'form' | 'setForm', any> & { formError: string; sending: boolean }) {
  return (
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
  );
}

type CustomerSupportContactFormProps = Record<'submit' | 'form' | 'setForm', any>
  & { sent: boolean; setSent: React.Dispatch<React.SetStateAction<boolean>>; formError: string; sending: boolean };

function CustomerSupportContactForm({ sent, setSent, submit, form, setForm, formError, sending }: CustomerSupportContactFormProps) {
  return (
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
            <CustomerSupportContactFields submit={submit} form={form} setForm={setForm} formError={formError} sending={sending} />
          )}
        </div>
      </div>
    </section>
  );
}

type CustomerSupportContentProps = Record<'faqRef' | 'cardCls' | 'iconCls' | 'openAssistant' | 'groups' | 'submit' | 'form' | 'setForm', any>
  & { query: string; setQuery: React.Dispatch<React.SetStateAction<string>>; setOpen: React.Dispatch<React.SetStateAction<string | null>>; count: number; category: string; setCategory: React.Dispatch<React.SetStateAction<string>>; chip: (on: boolean) => string; open: string | null; words: string[]; sent: boolean; setSent: React.Dispatch<React.SetStateAction<boolean>>; formError: string; sending: boolean };

type FaqSearchResultsProps = Pick<CustomerSupportContentProps, 'count' | 'setQuery' | 'setCategory' | 'groups' | 'open' | 'words' | 'setOpen'>;

function FaqSearchResults({ count, setQuery, setCategory, groups, open, words, setOpen }: FaqSearchResultsProps) {
  return (
    count === 0 ? (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-800">
        <p className="mb-2 text-xl font-bold text-slate-900 dark:text-white">{tr('No answers match')}</p>
        <p className="mb-5 text-base text-slate-600 dark:text-slate-300">{tr('Try different words, or send us your question.')}</p>
        <button
          type="button"
          onClick={() => { setQuery(''); setCategory('all'); }}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-base font-semibold text-white hover:bg-indigo-700"
        >
          {tr('Clear search')}
        </button>
      </div>
    ) : (
      <CustomerSupportFaqs groups={groups} open={open} words={words} count={count} setOpen={setOpen} />
    )
  );
}

function CustomerSupportContent({ faqRef, query, setQuery, setOpen, count, cardCls, iconCls, openAssistant, category, setCategory, chip, groups, open, words, sent, setSent, submit, form, setForm, formError, sending }: CustomerSupportContentProps) {
  return (
    <main className="main-content min-h-screen bg-slate-50 dark:bg-slate-900">
      <SupportBanner container={PAGE_CONTAINER} />
      <div className={`${PAGE_CONTAINER} space-y-20 pb-24 pt-10 sm:pt-12`}>
        {/* Search */}
        <section>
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
              <p className="mt-3 text-base text-slate-500 dark:text-slate-400" aria-live="polite">{tr('{count} {value} found below', { count, value: count === 1 ? tr('answer') : tr('answers') })}</p>
            )}
        </section>

        {/* Contact options */}
        <CustomerSupportContactOptions cardCls={cardCls} iconCls={iconCls} openAssistant={openAssistant} />

        {/* FAQs */}
        <section ref={faqRef} id="faq" className="scroll-mt-28" aria-labelledby="faq-title">
          <h2 id="faq-title" className="mb-6 text-3xl font-bold text-slate-900 dark:text-white">
            {tr('Frequently asked questions')}
          </h2>
          <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label={tr('Filter by category')}>
            {[{ id: 'all', title: msg('All') }, ...FAQ].map((c) => (
              <button key={c.id} type="button" aria-pressed={category === c.id} onClick={() => { setCategory(c.id); setOpen(null); }} className={chip(category === c.id)}>
                {tr(c.title)}
              </button>
            ))}
          </div>

          <FaqSearchResults count={count} setQuery={setQuery} setCategory={setCategory} groups={groups} open={open} words={words} setOpen={setOpen} />
        </section>

        {/* Contact form */}
        <CustomerSupportContactForm sent={sent} setSent={setSent} submit={submit} form={form} setForm={setForm} formError={formError} sending={sending} />
      </div>
    </main>
  );
}

type SupportFormSubmitArgs = Record<'form' | 'sendRequest' | 'setForm', any>
  & { setFormError: React.Dispatch<React.SetStateAction<string>>; setSent: React.Dispatch<React.SetStateAction<boolean>> };

function supportFormSubmit({ setFormError, form, sendRequest, setSent, setForm }: SupportFormSubmitArgs) {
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

  return { submit };
}

export default function CustomerSupportPage() {
  const faqRef = useRef<HTMLElement>(null);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [open, setOpen] = useState<string | null>(null);

  // Contact form
  const [form, setForm] = useState({ name: '', email: '', topic: TOPICS[0], message: '' });
  const [formError, setFormError] = useState('');
  const [sent, setSent] = useState(false);
  const [sendRequest, { loading: sending }] = useMutation(CREATE_SUPPORT_REQUEST);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const groups = FAQ.filter((g) => category === 'all' || g.id === category)
    .map((g) => ({
      ...g,
      items: g.items.filter((f) => words.every((w) => `${tr(f.q)} ${tr(f.a)}`.toLowerCase().includes(w))),
    }))
    .filter((g) => g.items.length > 0);
  const count = groups.reduce((n, g) => n + g.items.length, 0);

  const openAssistant = () => (window as any).chatbase?.('open');

  const { submit } = supportFormSubmit({ setFormError, form, sendRequest, setSent, setForm });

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
      <CustomerSupportContent faqRef={faqRef} query={query} setQuery={setQuery} setOpen={setOpen} count={count} cardCls={cardCls} iconCls={iconCls} openAssistant={openAssistant} category={category} setCategory={setCategory} chip={chip} groups={groups} open={open} words={words} sent={sent} setSent={setSent} submit={submit} form={form} setForm={setForm} formError={formError} sending={sending} />
      <Footer />
    </div>
  );
}
