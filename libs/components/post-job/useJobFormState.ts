import { useState } from 'react';
import { FormData, INITIAL } from './jobFormModel';

export function useJobFormState() {
  const [mounted, setMounted] = useState(false);
  const [form, setForm] = useState<FormData>(INITIAL);
  const [skillInput, setSkillInput] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  return {
    form,
    setIsSubmitting,
    setMounted,
    mounted,
    setForm,
    setSkillInput,
    setStep,
    step,
    skillInput,
    isSubmitting,
  };
}
