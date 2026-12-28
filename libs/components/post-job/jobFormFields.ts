/** Changing a form field and clearing its "filled by AI" highlight. */
import { FormData } from './jobFormModel';

export function jobFormFields({ setAiFilled, setForm, aiFilled }: {
  setAiFilled: any;
  setForm: any;
  aiFilled: any;
}) {
  const clearHighlight = (key: keyof FormData) =>
    setAiFilled((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      return next;
    });

  const update = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    clearHighlight(key);
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  /** Highlight style for a field the AI filled. It disappears when the buyer edits that field. */
  const hl = (key: keyof FormData) =>
    aiFilled.has(key) ? 'ai-filled' : '';

  return {
    update,
    hl,
    clearHighlight,
  };
}
