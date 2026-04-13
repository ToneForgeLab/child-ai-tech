import type {
  BreastFeedRecord,
  DiaperRecord,
  FormulaFeedRecord,
  SleepRecord,
} from '../types/models'
import type { DayAggregate } from '../types/analysis'
import { sleepDurationMinutes, toDateKey } from './dates'

export const buildDayAggregate = (
  dateKey: string,
  formulaFeeds: FormulaFeedRecord[],
  breastFeeds: BreastFeedRecord[],
  sleeps: SleepRecord[],
  diapers: DiaperRecord[],
): DayAggregate => {
  const totalFormulaMl = formulaFeeds
    .filter((f) => toDateKey(f.at) === dateKey)
    .reduce((s, f) => s + f.amountMl, 0)

  const breastSessions = breastFeeds.filter(
    (f) => toDateKey(f.at) === dateKey,
  ).length

  const totalSleepMinutes = sleeps
    .filter((s) => toDateKey(s.fellAsleepAt) === dateKey)
    .reduce(
      (sum, s) => sum + sleepDurationMinutes(s.fellAsleepAt, s.wokeAt),
      0,
    )

  const dayDiapers = diapers.filter((d) => toDateKey(d.at) === dateKey)
  const wetCount = dayDiapers.filter((d) => d.type === 'wet').length
  const poopCount = dayDiapers.filter((d) => d.type === 'poop').length

  return {
    dateKey,
    totalFormulaMl,
    breastSessions,
    totalSleepMinutes,
    wetCount,
    poopCount,
  }
}

/** 母乳按时长粗略折算毫升（示意，非医学标准） */
export const estimatedBreastMl = (sessions: BreastFeedRecord[]): number => {
  return sessions.reduce((s, b) => s + Math.min(120, b.durationMin * 4), 0)
}
