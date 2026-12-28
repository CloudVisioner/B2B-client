import React, { useState } from 'react';
import { nameProblem } from '../../utils/name';

type Props = React.InputHTMLAttributes<HTMLInputElement> & { value: string };

/**
 * A company or profile name field that says what is wrong under it. While the Korean keyboard is still
 * building a syllable it says nothing: ㅎ is on screen for a moment on the way to 한.
 */
export default function NameInput({ value, onCompositionStart, onCompositionEnd, onBlur, ...rest }: Props) {
  const [composing, setComposing] = useState(false);
  const problem = !composing && !rest.disabled && value !== '' ? nameProblem(value) : null;
  return (
    <>
      <input
        type="text"
        {...rest}
        value={value}
        aria-invalid={!!problem}
        onCompositionStart={(e) => {
          setComposing(true);
          onCompositionStart?.(e);
        }}
        onCompositionEnd={(e) => {
          setComposing(false);
          onCompositionEnd?.(e);
        }}
        onBlur={(e) => {
          setComposing(false);
          onBlur?.(e);
        }}
      />
      {problem && (
        <p role="alert" data-testid="name-error" className="mt-1 text-sm font-medium text-red-500">
          {problem}
        </p>
      )}
    </>
  );
}
