import React from 'react';
import Reveal from './Reveal';

/**
 * Consistent section heading with optional glass eyebrow badge and subtitle.
 */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'center',
  className = '',
}) {
  const alignClasses =
    align === 'left' ? 'text-left items-start' : 'text-center items-center mx-auto';

  return (
    <Reveal className={`flex flex-col max-w-3xl ${alignClasses} ${className}`}>
      {eyebrow && (
        <span className="glass-pill inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold uppercase tracking-widest text-brand-green mb-4">
          {eyebrow}
        </span>
      )}
      <h2 className="text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-brand-text leading-[1.12]">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-4 text-base md:text-lg text-brand-gray leading-relaxed max-w-2xl">
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}
