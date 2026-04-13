import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  BabyProfile,
  BreastFeedRecord,
  DiaperRecord,
  FormulaFeedRecord,
  NoteRecord,
  SleepRecord,
} from '../types/models'

const newId = (): string => crypto.randomUUID()

const defaultProfile: BabyProfile = {
  babyName: '',
  birthDate: '',
  birthWeightG: null,
  birthHeightCm: null,
  currentWeightG: null,
  currentHeightCm: null,
  gender: 'unknown',
  fullTerm: true,
}

type ToastState = { message: string | null; variant: 'success' | 'error' }

type AppStore = {
  profile: BabyProfile
  formulaFeeds: FormulaFeedRecord[]
  breastFeeds: BreastFeedRecord[]
  sleeps: SleepRecord[]
  diapers: DiaperRecord[]
  notes: NoteRecord[]
  toast: ToastState
  setProfile: (p: Partial<BabyProfile>) => void
  addFormulaFeed: (r: Omit<FormulaFeedRecord, 'id'>) => void
  removeFormulaFeed: (id: string) => void
  addBreastFeed: (r: Omit<BreastFeedRecord, 'id'>) => void
  removeBreastFeed: (id: string) => void
  addSleep: (r: Omit<SleepRecord, 'id'>) => void
  removeSleep: (id: string) => void
  addDiaper: (r: Omit<DiaperRecord, 'id'>) => void
  removeDiaper: (id: string) => void
  addNote: (r: Omit<NoteRecord, 'id'>) => void
  removeNote: (id: string) => void
  showToast: (message: string, variant?: ToastState['variant']) => void
  clearToast: () => void
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      profile: defaultProfile,
      formulaFeeds: [],
      breastFeeds: [],
      sleeps: [],
      diapers: [],
      notes: [],
      toast: { message: null, variant: 'success' },

      setProfile: (p) =>
        set((s) => ({ profile: { ...s.profile, ...p } })),

      addFormulaFeed: (r) =>
        set((s) => ({
          formulaFeeds: [...s.formulaFeeds, { ...r, id: newId() }],
        })),

      removeFormulaFeed: (id) =>
        set((s) => ({
          formulaFeeds: s.formulaFeeds.filter((x) => x.id !== id),
        })),

      addBreastFeed: (r) =>
        set((s) => ({
          breastFeeds: [...s.breastFeeds, { ...r, id: newId() }],
        })),

      removeBreastFeed: (id) =>
        set((s) => ({
          breastFeeds: s.breastFeeds.filter((x) => x.id !== id),
        })),

      addSleep: (r) =>
        set((s) => ({
          sleeps: [...s.sleeps, { ...r, id: newId() }],
        })),

      removeSleep: (id) =>
        set((s) => ({
          sleeps: s.sleeps.filter((x) => x.id !== id),
        })),

      addDiaper: (r) =>
        set((s) => ({
          diapers: [...s.diapers, { ...r, id: newId() }],
        })),

      removeDiaper: (id) =>
        set((s) => ({
          diapers: s.diapers.filter((x) => x.id !== id),
        })),

      addNote: (r) =>
        set((s) => ({
          notes: [...s.notes, { ...r, id: newId() }],
        })),

      removeNote: (id) =>
        set((s) => ({
          notes: s.notes.filter((x) => x.id !== id),
        })),

      showToast: (message, variant = 'success') =>
        set({ toast: { message, variant } }),

      clearToast: () => set({ toast: { message: null, variant: 'success' } }),
    }),
    {
      name: 'yuzhi-ai-demo-v1',
      partialize: (s) => ({
        profile: s.profile,
        formulaFeeds: s.formulaFeeds,
        breastFeeds: s.breastFeeds,
        sleeps: s.sleeps,
        diapers: s.diapers,
        notes: s.notes,
      }),
    },
  ),
)
