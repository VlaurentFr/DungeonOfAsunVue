import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Badge } from './Badge.vue'

// Petite étiquette au trait de la charte : neutre (défaut), cuivrée (secondary),
// cramoisie (destructive : premier tag d'article, Corruption) ou « Bientôt » (pointillé)
export const badgeVariants = cva(
  'tw:inline-flex tw:items-center tw:gap-1 tw:w-fit tw:shrink-0 tw:whitespace-nowrap tw:rounded-sm tw:border tw:px-2 tw:text-xs tw:[&>svg]:size-3 tw:[&>svg]:pointer-events-none',
  {
    variants: {
      variant: {
        default: 'tw:border-(--border-default) tw:text-(--text-secondary)',
        secondary: 'tw:border-(--color-secondary-active) tw:text-(--text-link)',
        destructive: 'tw:border-(--color-primary) tw:text-(--text-accent)',
        bientot:
          'tw:border-dashed tw:border-(--border-default) tw:px-1 tw:font-(family-name:--font-family-body) tw:font-normal tw:italic tw:tracking-normal tw:leading-[1.4] tw:text-(--text-subtle)'
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
)
export type BadgeVariants = VariantProps<typeof badgeVariants>
