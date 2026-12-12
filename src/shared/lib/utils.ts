import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

// Fusionne les classes des composants shadcn-vue ; le préfixe tw: est celui de app/styles/shadcn.css
const twMerge = extendTailwindMerge({ prefix: 'tw' })

export function cn(...entrees: ClassValue[]) {
  return twMerge(clsx(entrees))
}
