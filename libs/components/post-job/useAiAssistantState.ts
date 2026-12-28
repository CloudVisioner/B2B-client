import { useState, useEffect, useRef } from 'react';
import { AiResult } from './AiAssistBox';
import { FormData } from './jobFormModel';

export function useAiAssistantState({ form }: {
  form: FormData;
}) {
  // ── AI assistant (suggests only; the buyer clicks Post) ──
  const [aiText, setAiText] = useState('');
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<AiResult | null>(null);
  const [aiFilled, setAiFilled] = useState<Set<keyof FormData>>(new Set());
  /** The form as it was before the AI filled it, for Undo. */
  const beforeAi = useRef<FormData | null>(null);
  const formRef = useRef(form);
  formRef.current = form;
  const fillTimers = useRef<number[]>([]);
  const stopFilling = () => {
    fillTimers.current.forEach((t) => window.clearTimeout(t));
    fillTimers.current = [];
  };
  useEffect(() => stopFilling, []);

  return {
    setAiFilled,
    aiFilled,
    aiText,
    setAiError,
    stopFilling,
    formRef,
    beforeAi,
    fillTimers,
    setAiResult,
    setAiText,
    aiError,
    aiResult,
  };
}
