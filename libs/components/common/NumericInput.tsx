import React, { useRef } from 'react';

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> & {
  value: string | number;
  onValueChange: (value: string) => void;
  /** Phone numbers also keep + - ( ) and spaces. */
  phone?: boolean;
};

/**
 * A field that only ever holds digits, also with a Korean keyboard. It is type="text" on purpose:
 * type="number" keeps a half-typed letter on screen while reporting an empty value.
 */
export default function NumericInput({ value, onValueChange, phone, ...rest }: Props) {
  /** What was in the field when the keyboard started building a character (null: not composing). */
  const beforeComposing = useRef<string | null>(null);
  const clean = (input: HTMLInputElement, text = input.value) => {
    const next = text.replace(phone ? /[^0-9+() -]/g : /[^0-9]/g, '');
    if (next !== input.value) input.value = next;
    onValueChange(next);
  };
  // A stored amount with cents is shown rounded: dropping the dot on the first edit would make 1800.50 into 180050.
  const shown = !phone && /^\d+\.\d+$/.test(String(value)) ? String(Math.round(Number(value))) : value;
  return (
    <input
      {...rest}
      type={phone ? 'tel' : 'text'}
      inputMode={phone ? 'tel' : 'numeric'}
      value={shown}
      onChange={(e) => clean(e.currentTarget)}
      onCompositionStart={(e) => {
        beforeComposing.current = e.currentTarget.value;
      }}
      // A composed character is never a digit, so the field goes back to what it was (some keyboards also repeat a digit).
      onCompositionEnd={(e) => {
        clean(e.currentTarget, beforeComposing.current ?? e.currentTarget.value);
        beforeComposing.current = null;
      }}
    />
  );
}
