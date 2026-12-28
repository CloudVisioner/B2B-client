import React, { useRef, useState } from 'react';
import Head from 'next/head';
import { useMutation } from '@apollo/client';
import Footer from '../libs/components/layout/Footer';
import { CREATE_SUPPORT_REQUEST } from '../apollo/user/mutation';
import { tr } from '../libs/i18n';
import { FAQ } from '../libs/content/faq';
import { TOPICS, SUPPORT_EMAIL, CustomerSupportContent } from '@/libs/components/support/SupportSections';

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
