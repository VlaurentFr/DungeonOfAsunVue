import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Button } from './Button.vue'

// Boutons courants de la charte (l'apparat reste à BoutonGrand) :
// default = bouton sobre des petites actions, destructive = sa version danger,
// secondary = bouton au trait des calculateurs MJ
export const buttonVariants = cva(
  "tw:inline-flex tw:items-center tw:justify-center tw:gap-2 tw:shrink-0 tw:min-h-11 tw:whitespace-nowrap tw:rounded-sm tw:border tw:font-(family-name:--font-family-body) tw:text-sm tw:no-underline tw:cursor-pointer tw:disabled:cursor-not-allowed tw:disabled:opacity-50 tw:[&_svg]:pointer-events-none tw:[&_svg]:shrink-0 tw:[&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'tw:bg-(--bg-surface-container) tw:border-(--border-default) tw:text-(--text-link) tw:hover:not-disabled:bg-(--bg-surface-container-high) tw:hover:not-disabled:border-(--color-secondary-active) tw:hover:not-disabled:text-(--text-link-hover)',
        destructive:
          'tw:bg-(--bg-surface-container) tw:border-(--color-primary) tw:text-(--color-danger-text) tw:hover:not-disabled:bg-(--color-danger-container) tw:hover:not-disabled:text-(--text-primary)',
        secondary:
          'tw:bg-transparent tw:border-(--border-default) tw:text-(--text-secondary) tw:font-semibold tw:hover:not-disabled:bg-(--state-hover-overlay) tw:hover:not-disabled:border-(--border-strong) tw:hover:not-disabled:text-(--text-primary)'
      },
      size: {
        default: 'tw:px-4',
        sm: 'tw:px-3',
        icon: 'tw:size-11'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
)
export type ButtonVariants = VariantProps<typeof buttonVariants>
