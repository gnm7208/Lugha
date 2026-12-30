import type { ButtonHTMLAttributes } from 'react'

export const primary =
  'press inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 font-semibold text-white disabled:opacity-45'

export const Button = ({ className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button type="button" {...props} className={`${primary} ${className}`} />
)
