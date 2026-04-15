'use client';

import { motion } from 'framer-motion';
import { forwardRef } from 'react';
import clsx from 'clsx';

interface GlowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  children: React.ReactNode;
  className?: string;
}

/**
 * Reusable CTA button with glow pulse and hover animation.
 */
const GlowButton = forwardRef<HTMLButtonElement, GlowButtonProps>(
  ({ variant = 'primary', size = 'md', loading, children, className, disabled, ...props }, ref) => {
    const sizes = {
      sm:  'px-4 py-2 text-sm',
      md:  'px-6 py-3 text-sm',
      lg:  'px-8 py-4 text-base',
      xl:  'px-10 py-5 text-lg',
    };

    const variants = {
      primary: clsx(
        'bg-gradient-to-r from-violet-600 to-purple-600',
        'hover:from-violet-500 hover:to-purple-500',
        'text-white shadow-glow ring-pulse',
        'disabled:opacity-50 disabled:cursor-not-allowed',
      ),
      outline: clsx(
        'bg-transparent border border-violet-400',
        'hover:border-violet-600 hover:bg-violet-50',
        'text-violet-600 hover:text-violet-700',
      ),
      ghost: clsx(
        'bg-transparent',
        'hover:bg-violet-50',
        'text-gray-500 hover:text-violet-700',
      ),
    };

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: disabled ? 1 : 1.03 }}
        whileTap={  { scale: disabled ? 1 : 0.97 }}
        className={clsx(
          'relative inline-flex items-center justify-center gap-2',
          'rounded-xl font-semibold leading-none',
          'transition-all duration-200',
          'select-none cursor-pointer',
          sizes[size],
          variants[variant],
          className,
        )}
        disabled={disabled || loading}
        {...(props as React.ComponentPropsWithoutRef<typeof motion.button>)}
      >
        {loading && (
          <svg
            className="w-4 h-4 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {children}
      </motion.button>
    );
  },
);

GlowButton.displayName = 'GlowButton';
export default GlowButton;
