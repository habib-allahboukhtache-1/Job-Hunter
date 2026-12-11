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