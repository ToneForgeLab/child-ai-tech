export type Gender = 'male' | 'female' | 'unknown'

export type BreastSatisfaction = 'good' | 'ok' | 'poor'

export type DiaperType = 'wet' | 'poop'

export type BabyProfile = {
  babyName: string
  birthDate: string
  birthWeightG: number | null
  birthHeightCm: number | null
  currentWeightG: number | null
  currentHeightCm: number | null
  gender: Gender
  fullTerm: boolean
}

export type FormulaFeedRecord = {
  id: string
  at: string
  amountMl: number
}

export type BreastFeedRecord = {
  id: string
  at: string
  side: 'left' | 'right'
  durationMin: number
  satisfaction: BreastSatisfaction
}

export type SleepRecord = {
  id: string
  fellAsleepAt: string
  wokeAt: string
}

export type DiaperRecord = {
  id: string
  at: string
  type: DiaperType
}

export type NoteRecord = {
  id: string
  at: string
  text: string
}

export type AppStateSnapshot = {
  profile: BabyProfile
  formulaFeeds: FormulaFeedRecord[]
  breastFeeds: BreastFeedRecord[]
  sleeps: SleepRecord[]
  diapers: DiaperRecord[]
  notes: NoteRecord[]
}
