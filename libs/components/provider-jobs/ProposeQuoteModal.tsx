import { ServiceRequest } from './types';
import React from 'react';
import { toDateTimeValue } from '@/libs/utils/dateInput';
import { validUntilBounds, validUntilError } from '../../utils/quoteDate';
import { tr, currency } from '../../i18n';
import { codeLabel } from '../../i18n/labels';
import NumericInput from '../common/NumericInput';

type ProposeQuoteModalProps =
  {
    open: boolean; onClose: () => void; job: ServiceRequest | null;
    onSubmit: (params: { amount: number; message: string; validUntil: string }) => void; disabled?: boolean;
    providerOrgId?: string; existingQuote?: any; initialAmount?: number | null; initialMessage?: string;
    initialValidUntil?: string;
  };

function ProposeQuoteHeader({ isEditing, job, onClose }: Pick<ProposeQuoteModalProps, 'onClose'> & { isEditing: boolean; job: any }) {
  return (
    <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-800">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            {isEditing ? tr('Edit Quote') : tr('Propose Quote')}
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {job.reqTitle || tr('Request #{value}', { value: job._id.slice(-6) })}
          </p>
        </div>
        <button 
          onClick={onClose} 
          className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-slate-400"
        >
          <span translate="no" className="notranslate material-symbols-outlined text-xl">close</span>
        </button>
      </div>
    </div>
  );
}

type QuoteValidUntilFieldProps = { dateError: string; validUntil: string; setValidUntil: React.Dispatch<React.SetStateAction<string>>; dateBounds: any };

function QuoteValidUntilField({ dateError, dateBounds, validUntil, setValidUntil }: QuoteValidUntilFieldProps) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
        {tr('Valid Until')}{' '}<span className="text-red-500">*</span>
      </label>
      <input
        type="datetime-local"
        aria-label={tr('Valid Until')}
        aria-invalid={!!dateError}
        min={dateBounds.min}
        max={dateBounds.max}
        value={validUntil}
        onChange={(e) => setValidUntil(e.target.value)}
        className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
      />
      {dateError && (
        <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">{dateError}</p>
      )}
    </div>
  );
}

type ProposeQuoteFieldsProps = Pick<ProposeQuoteModalProps, 'providerOrgId' | 'existingQuote'>
  & { isEditing: boolean; amount: number | ""; setAmount: React.Dispatch<React.SetStateAction<number | "">>; dateError: string; validUntil: string; setValidUntil: React.Dispatch<React.SetStateAction<string>>; message: string; setMessage: React.Dispatch<React.SetStateAction<string>>; dateBounds: any };

function ProposeQuoteFields({ providerOrgId, isEditing, existingQuote, amount, setAmount, dateError, dateBounds, validUntil, setValidUntil, message, setMessage }: ProposeQuoteFieldsProps) {
  return (
    <div className="px-6 py-6 space-y-5 max-h-[70vh] overflow-y-auto">
      {!providerOrgId && (
        <div className="p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
          <p className="text-sm text-amber-800 dark:text-amber-300">
            {tr('You must create your provider organization profile before sending quotes.')}
          </p>
        </div>
      )}

      {isEditing && existingQuote && (
        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {tr('Status:')}{' '}<span className="font-semibold">{codeLabel('quote', existingQuote.quoteStatus)}</span>
          </p>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          {tr('Quote Amount')}{' '}<span className="text-red-500">*</span>
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">{currency()}</span>
          <NumericInput
            value={amount}
            onValueChange={(v) => setAmount(v === '' ? '' : Number(v))}
            placeholder="7500"
            className="w-full pl-14 pr-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
          />
        </div>
      </div>

      <QuoteValidUntilField dateError={dateError} dateBounds={dateBounds} validUntil={validUntil} setValidUntil={setValidUntil} />

      <div>
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          {tr('Message')}{' '}<span className="text-red-500">*</span>
        </label>
        <textarea
          rows={6}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={tr('Describe your approach, timeline, and scope...')}
          className="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all resize-y"
        />
      </div>
    </div>
  );
}

type ProposeQuoteFormProps = Pick<ProposeQuoteModalProps, 'onClose' | 'providerOrgId' | 'existingQuote' | 'disabled' | 'onSubmit'>
  & Record<'job' | 'dateBounds', any>
  & { isEditing: boolean; amount: number | ""; setAmount: React.Dispatch<React.SetStateAction<number | "">>; dateError: string; validUntil: string; setValidUntil: React.Dispatch<React.SetStateAction<string>>; message: string; setMessage: React.Dispatch<React.SetStateAction<string>>; canSubmit: boolean };

function ProposeQuoteForm({ isEditing, job, onClose, providerOrgId, existingQuote, amount, setAmount, dateError, dateBounds, validUntil, setValidUntil, message, setMessage, canSubmit, disabled, onSubmit }: ProposeQuoteFormProps) {
  return (
    <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 shadow-xl rounded-2xl overflow-hidden">
      {/* Simple Header */}
      <ProposeQuoteHeader isEditing={isEditing} job={job} onClose={onClose} />

      {/* Simple Form Body */}
      <ProposeQuoteFields providerOrgId={providerOrgId} isEditing={isEditing} existingQuote={existingQuote} amount={amount} setAmount={setAmount} dateError={dateError} dateBounds={dateBounds} validUntil={validUntil} setValidUntil={setValidUntil} message={message} setMessage={setMessage} />

      {/* Simple Footer */}
      <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-3">
        <button 
          onClick={onClose} 
          className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors"
        >
          {tr('Cancel')}
        </button>
        <button
          disabled={!canSubmit || disabled}
          onClick={() => onSubmit({ amount: amount as number, message, validUntil })}
          className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isEditing ? tr('Update') : tr('Submit')}
        </button>
      </div>
    </div>
  );
}

// ── Propose Quote Modal
export function ProposeQuoteModal({
  open, onClose, job, onSubmit, disabled, providerOrgId, existingQuote, initialAmount, initialMessage,
  initialValidUntil,
}: ProposeQuoteModalProps) {
  const [amount, setAmount] = React.useState<number | ''>('');
  const [message, setMessage] = React.useState('');
  const [validUntil, setValidUntil] = React.useState('');

  React.useEffect(() => {
    // Set initial values if provided (for editing) or reset
    if (open) {
      // Priority: initial props > existingQuote > reset
      if (initialAmount !== null && initialAmount !== undefined) {
        setAmount(initialAmount);
        setMessage(initialMessage || '');
        setValidUntil(initialValidUntil || '');
      } else if (existingQuote) {
        setAmount(existingQuote.quoteAmount || '');
        setMessage(existingQuote.quoteMessage || '');
        if (existingQuote.quoteValidUntil) {
          const date = new Date(existingQuote.quoteValidUntil);
          setValidUntil(toDateTimeValue(date));
        } else {
          setValidUntil('');
        }
      } else {
        setAmount('');
        setMessage('');
        setValidUntil('');
      }
    } else {
      // Reset when modal closes
      setAmount('');
      setMessage('');
      setValidUntil('');
    }
  }, [open, initialAmount, initialMessage, initialValidUntil, existingQuote]);

  if (!open || !job) return null;
  const dateBounds = validUntilBounds(job.reqDeadline);
  const dateError = validUntilError(validUntil, job.reqDeadline);
  const canSubmit = !!providerOrgId && typeof amount === 'number' && amount > 0 && message.trim().length > 0 && !!validUntil && !dateError;
  const isEditing = !!existingQuote;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <ProposeQuoteForm isEditing={isEditing} job={job} onClose={onClose} providerOrgId={providerOrgId} existingQuote={existingQuote} amount={amount} setAmount={setAmount} dateError={dateError} dateBounds={dateBounds} validUntil={validUntil} setValidUntil={setValidUntil} message={message} setMessage={setMessage} canSubmit={canSubmit} disabled={disabled} onSubmit={onSubmit} />
    </div>
  );
}
