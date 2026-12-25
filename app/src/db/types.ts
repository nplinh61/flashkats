import type { Lang } from '../i18n'
import type { Rating, SrsState } from '../srs/types'

export type Tint = 'mint' | 'lilac' | 'sky' | 'rose' | 'butter' | 'peach'
export type CardSkin = 'plain' | 'grid' | 'peach' | 'mint' | 'dots'

export interface Folder {
  id: string
  name: string
  createdAt: number
  updatedAt: number
}

export interface Deck {
  id: string
  name: string
  glyph: string
  tint: Tint
  folderId: string | null
  pinned: boolean
  /** Exam date as milliseconds since epoch */
  examDate: number | null
  /** Language used to read the front or back aloud. Missing or null means the app detects it for each card. */
  speakFront?: Lang | null
  speakBack?: Lang | null
  createdAt: number
  updatedAt: number
}

export interface Card extends SrsState {
  id: string
  deckId: string
  front: string
  /** Empty for cloze cards, where the answers sit inside the front text. */
  back: string
  /** Missing means a basic card. */
  kind?: 'basic' | 'cloze'
  /** Ids of pictures in the images table. Pictures stay on this device. */
  frontImage?: string
  backImage?: string
  tags: string[]
  skin: CardSkin
  /** Day the card was first studied, null while it is still new */
  introducedAt: number | null
  createdAt: number
  updatedAt: number
}

/** A picture shrunk to a JPEG data URL. */
export interface ImageRow {
  id: string
  data: string
}

export interface ReviewLog {
  id: string
  cardId: string
  deckId: string
  at: number
  rating: Rating
}

/** One finished mock exam. Kept on this device. */
export interface ExamResult {
  id: string
  deckId: string
  at: number
  total: number
  correct: number
  seconds: number
}

/** Marks a deleted row so that sync can remove it on the other device. */
export interface Tombstone {
  id: string
  table: 'folders' | 'decks' | 'cards'
  deletedAt: number
}
