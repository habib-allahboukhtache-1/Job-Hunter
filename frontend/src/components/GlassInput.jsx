import React, { useState } from 'react';

/**
 * Frosted glass input with floating label, optional leading icon, right action slot, and focus glow.
 */
export default function GlassInput({
  id,
  label,
  icon: Icon,
  rightElement,
  error,
  value,
  placeholder = ' ',
  className = '',
  inputClassName = '',
  ...props
}) {
  const [focused, setFocused] = useState(false);
  const hasValue = value !== undefined && value !== null && String(value).length > 0;
  const isFloating = focused || hasValue;

  return (
    <div className={`relative ${className}`}>
      <div
        className={`relative flex items-center rounded-2xl bg-white/60 backdrop-blur-md border transition-all duration-200 ${
          error
            ? 'border-red-400/80 ring-2 ring-red-400/25'
            : focused
              ? 'border-brand-green/80 bg-white/80 ring-4 ring-brand-green/12 shadow-[0_8px_24px_-8px_rgba(18,63,48,0.18)]'
              : 'border-white/75 hover:border-brand-green/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]'
        }`}
      >
        {Icon && (
          <Icon
            className={`ml-4 w-4 h-4 shrink-0 transition-colors duration-200 ${
              error
                ? 'text-red-500'
                : focused
                  ? 'text-brand-green'
                  : 'text-brand-gray/70'
            }`}
          />
        )}