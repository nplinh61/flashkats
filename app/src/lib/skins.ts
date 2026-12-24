import type { CardSkin } from '../db/types'

export const SKIN_ORDER: CardSkin[] = ['plain', 'grid', 'peach', 'mint', 'dots']

const GRID = 'linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px), var(--surface)'

export const SKIN_BG: Record<CardSkin, string> = {
  plain: 'var(--surface)',
  grid: GRID,
  peach: 'var(--primary-soft)',
  mint: 'var(--mint)',
  dots: 'radial-gradient(var(--rose-fg) 1px, transparent 1.4px), var(--rose)',
}

export const SKIN_SIZE: Record<CardSkin, string | undefined> = {
  plain: undefined, grid: '20px 20px', peach: undefined, mint: undefined, dots: '12px 12px',
}
