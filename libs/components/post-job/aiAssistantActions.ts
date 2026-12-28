/** The AI helper on the post-job form. */
import { FormData } from './jobFormModel';
import { oneOf } from '../../graphql/oneOf';
import { Category, Urgency } from '../../graphql/schema.generated';
import { subOptions } from '../../utils/categories';
import { aiErrorText } from './aiText';

type AiAssistantActionsProps =
  Record<
    'setAiError' | 'aiFillForm' | 'formRef' | 'aiFilled' | 'beforeAi' | 'setAiFilled' | 'fillTimers' | 'setForm'
    | 'setAiResult' | 'setAiText',
    any>
  & { aiText: string; aiLoading: boolean; stopFilling: () => void };

type AiUndoHandlersArgs = Pick<AiAssistantActionsProps, 'stopFilling' | 'beforeAi' | 'setForm' | 'aiFilled' | 'setAiFilled' | 'setAiResult' | 'setAiText' | 'setAiError'>;

function aiUndoHandlers({ stopFilling, beforeAi, setForm, aiFilled, setAiFilled, setAiResult, setAiText, setAiError }: AiUndoHandlersArgs) {
  const handleAiUndo = () => {
    stopFilling();
    const before = beforeAi.current;
    if (before) {
      setForm((current) => {
        const next: any = { ...current };
        aiFilled.forEach((key) => {
          next[key] = before[key];
        });
        return next;
      });
    }
    setAiFilled(new Set());
    setAiResult(null);
  };

  const handleAiClear = () => {
    stopFilling();
    setAiText('');
    setAiResult(null);
    setAiError(null);
    setAiFilled(new Set());
  };

  return { handleAiClear, handleAiUndo };
}

/**
 * Fills the form from the AI answer. It never overwrites what the buyer typed, and Undo puts the old values back.
 * The server limits how often it can be used.
 */
export function aiAssistantActions({ aiText, aiLoading, setAiError, aiFillForm, stopFilling, formRef, aiFilled, beforeAi, setAiFilled, fillTimers, setForm, setAiResult, setAiText }: AiAssistantActionsProps) {
  const handleAiFill = async () => {
    if (!aiText.trim() || aiLoading) return;
    setAiError(null);
    try {
      const { data } = await aiFillForm({ variables: { input: { text: aiText.trim() } } });
      const r = data?.aiFillJobForm;
      if (!r) throw new Error('empty');
      const f = r.fields || {};
      const filled = new Set<keyof FormData>();
      stopFilling();
      const prev = formRef.current;
      const next = (() => {
        // The AI may fill empty fields, or fields it filled before. It never overwrites what the buyer typed.
        const canSet = (k: keyof FormData, isEmpty: boolean) => isEmpty || aiFilled.has(k);
        const next = { ...prev };
        if (f.title && canSet('title', !prev.title.trim())) { next.title = f.title; filled.add('title'); }
        if (f.description && canSet('description', !prev.description.trim())) { next.description = f.description; filled.add('description'); }
        const category = oneOf(Category, f.category, null);
        const fits = (c: Category) => subOptions(c).find((s) => s.value === f.subCategory)?.value;
        if (category && canSet('category', !prev.category)) {
          next.category = category;
          filled.add('category');
          const found = fits(category);
          if (found) filled.add('subcategory');
          next.subcategory = found ?? '';
        } else if (category && prev.category === category) {
          const found = fits(category);
          if (found && canSet('subcategory', !prev.subcategory)) { next.subcategory = found; filled.add('subcategory'); }
        }
        if (typeof f.budgetUsd === 'number' && canSet('budgetRange', !prev.budgetRange)) { next.budgetRange = String(f.budgetUsd); filled.add('budgetRange'); }
        if (f.deadline && canSet('deadline', !prev.deadline)) { next.deadline = f.deadline; filled.add('deadline'); }
        if (f.urgency && canSet('urgency', prev.urgency === Urgency.NORMAL)) {
          next.urgency = oneOf(Urgency, f.urgency, Urgency.NORMAL);
          if (f.urgency !== Urgency.NORMAL) filled.add('urgency');
        }
        if (f.skills?.length && canSet('skills', prev.skills.length === 0)) { next.skills = f.skills; filled.add('skills'); }
        return next;
      })();
      beforeAi.current = prev;
      setAiFilled(new Set());
      // One field after another (all at once when the visitor asked for less motion).
      const pause = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220;
      Array.from(filled).forEach((key, i) => {
        fillTimers.current.push(
          window.setTimeout(() => {
            // Skip a field the buyer changed in the meantime.
            if (formRef.current[key] !== prev[key]) return;
            setForm((current) => ({ ...current, [key]: next[key] }));
            setAiFilled((current) => new Set(current).add(key));
          }, i * pause),
        );
      });
      setAiResult({
        questions: r.questions || [],
        providers: r.providers || [],
        providersMessage: r.providersMessage,
        providersExplainedByAi: !!r.providersExplainedByAi,
        location: r.location,
      });
    } catch (error) {
      setAiResult(null);
      setAiError(aiErrorText(error));
    }
  };

  /** Puts back what was there before, for the fields still marked as AI filled (edited fields stay). */
  const { handleAiClear, handleAiUndo } = aiUndoHandlers({ stopFilling, beforeAi, setForm, aiFilled, setAiFilled, setAiResult, setAiText, setAiError });

  return {
    handleAiFill,
    handleAiClear,
    handleAiUndo,
  };
}
