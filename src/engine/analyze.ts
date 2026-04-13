import type { BabyProfile } from '../types/models'
import type { DayAnalysis } from '../types/analysis'
import { approximateMonthAge } from '../lib/dates'
import { buildDayAggregate, estimatedBreastMl } from '../lib/aggregate'
import type {
  BreastFeedRecord,
  DiaperRecord,
  FormulaFeedRecord,
  SleepRecord,
} from '../types/models'
import { parseISO } from 'date-fns'

const disclaimer =
  '本报告为基于本地记录的示意分析，不能替代医疗诊断。若宝宝出现发热、精神差、拒奶、脱水等情况，请立即就医。'

const stablePercentile = (seed: string, min: number, max: number): number => {
  let h = 0
  for (let i = 0; i < seed.length; i += 1) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0
  }
  const t = (h % 1000) / 1000
  return Math.round(min + t * (max - min))
}

/** 同月龄参考总奶量区间（示意 ml/天） */
const expectedTotalMlBand = (months: number): { low: number; high: number } => {
  if (months <= 2) return { low: 400, high: 900 }
  if (months <= 6) return { low: 600, high: 1100 }
  return { low: 500, high: 900 }
}

/** 同月龄参考睡眠分钟/天 */
const expectedSleepMinutesBand = (months: number): { low: number; high: number } => {
  if (months <= 3) return { low: 840, high: 1200 }
  if (months <= 6) return { low: 780, high: 1080 }
  return { low: 720, high: 1020 }
}

export const analyzeDay = (
  profile: BabyProfile,
  dateKey: string,
  formulaFeeds: FormulaFeedRecord[],
  breastFeeds: BreastFeedRecord[],
  sleeps: SleepRecord[],
  diapers: DiaperRecord[],
  recentDayKeys: string[],
): DayAnalysis => {
  const ref = parseISO(`${dateKey}T12:00:00`)
  const months = profile.birthDate
    ? approximateMonthAge(profile.birthDate, ref)
    : 3

  const agg = buildDayAggregate(
    dateKey,
    formulaFeeds,
    breastFeeds,
    sleeps,
    diapers,
  )

  const breastToday = breastFeeds.filter(
    (b) => b.at.startsWith(dateKey),
  )
  const breastMl = estimatedBreastMl(breastToday)
  const totalLiquids = agg.totalFormulaMl + breastMl

  const band = expectedTotalMlBand(months)
  const sleepBand = expectedSleepMinutesBand(months)

  const seed = `${profile.babyName || 'baby'}-${months}-${dateKey}`
  const pctLiquids = stablePercentile(`${seed}-liq`, 15, 92)
  const pctSleep = stablePercentile(`${seed}-sleep`, 20, 88)

  const percentileHints: string[] = []
  percentileHints.push(
    `综合配方奶与母乳时长折算，今日总摄入约 ${Math.round(totalLiquids)} ml；在同月龄参考分布中约位于第 ${pctLiquids} 百分位附近（示意）。`,
  )
  percentileHints.push(
    `今日总睡眠约 ${Math.round(agg.totalSleepMinutes / 60)} 小时；在同月龄参考分布中约位于第 ${pctSleep} 百分位附近（示意）。`,
  )
  percentileHints.push(
    `今日记录尿不湿 ${agg.wetCount} 次（湿）、大便 ${agg.poopCount} 次。`,
  )

  const anomalies: DayAnalysis['anomalies'] = []
  const todos: DayAnalysis['todos'] = []

  if (totalLiquids < band.low * 0.75) {
    anomalies.push({
      id: 'low-intake',
      title: '总摄入量偏低',
      detail:
        '今日总奶量（含折算）明显低于同月龄常见下限，需结合精神状态与尿量综合判断。',
    })
    todos.push({
      id: 't-observe-feed',
      title: '建议密切观察喂养与尿量，必要时咨询儿科医生。',
      severity: 'watch',
    })
  }

  if (agg.totalSleepMinutes < sleepBand.low * 0.65) {
    anomalies.push({
      id: 'low-sleep',
      title: '睡眠时长可能不足',
      detail:
        '当前睡眠总时长对于该月龄婴儿来说可能显著偏少（基于本地记录）。',
    })
    todos.push({
      id: 't-sleep-signal',
      title: '建议缩短清醒窗口，留意睡眠信号后尽快哄睡。',
      severity: 'info',
    })
  }

  const prevKeys = recentDayKeys.filter((k) => k < dateKey).slice(-4)
  if (prevKeys.length >= 3) {
    const prevAggs = prevKeys.map((k) =>
      buildDayAggregate(k, formulaFeeds, breastFeeds, sleeps, diapers),
    )
    const prevBreast = prevKeys.map((k) =>
      estimatedBreastMl(breastFeeds.filter((b) => b.at.startsWith(k))),
    )
    const prevTotals = prevAggs.map(
      (a, i) => a.totalFormulaMl + prevBreast[i],
    )
    const avgPrev =
      prevTotals.reduce((s, x) => s + x, 0) / Math.max(1, prevTotals.length)

    if (avgPrev > 50 && totalLiquids < avgPrev * 0.75) {
      anomalies.push({
        id: 'drop-milk',
        title: '奶量较前段日期下降',
        detail:
          '当前喂养间隔拉长且奶量下降，可能进入厌奶期（概率约 70%，示意）。',
        probability: 0.7,
      })
      todos.push({
        id: 't-wait',
        title: '建议先观察 3 天，无需强行干预；若体重增长异常再就医。',
        severity: 'watch',
      })
    }
  }

  const intervalIssue = checkFeedingIntervals(
    dateKey,
    formulaFeeds,
    breastFeeds,
    totalLiquids,
    avgPrevLiquids(prevKeys, formulaFeeds, breastFeeds),
  )
  if (intervalIssue) {
    anomalies.push(intervalIssue.anomaly)
    todos.push(intervalIssue.todo)
  }

  const overallOk = anomalies.length === 0

  const summaryLine = overallOk
    ? '根据当前记录，今日喂养与睡眠大致处于可观察范围内（示意）。'
    : '根据当前记录，存在需要关注的信号，请结合宝宝状态谨慎判断。'

  if (anomalies.some((a) => a.id === 'low-intake' && totalLiquids < 200)) {
    todos.push({
      id: 't-er',
      title: '若出现拒奶、嗜睡或脱水表现，建议立刻就医。',
      severity: 'urgent',
    })
  }

  return {
    dateKey,
    overallOk,
    summaryLine,
    percentileHints,
    anomalies,
    todos,
    disclaimer,
  }
}

const avgPrevLiquids = (
  prevKeys: string[],
  formulaFeeds: FormulaFeedRecord[],
  breastFeeds: BreastFeedRecord[],
): number => {
  if (prevKeys.length === 0) return 0
  let sum = 0
  for (const k of prevKeys) {
    const f = formulaFeeds.filter((x) => x.at.startsWith(k))
    const b = breastFeeds.filter((x) => x.at.startsWith(k))
    sum +=
      f.reduce((s, x) => s + x.amountMl, 0) + estimatedBreastMl(b)
  }
  return sum / prevKeys.length
}

const checkFeedingIntervals = (
  dateKey: string,
  formulaFeeds: FormulaFeedRecord[],
  breastFeeds: BreastFeedRecord[],
  totalLiquids: number,
  avgPrev: number,
):
  | {
      anomaly: DayAnalysis['anomalies'][0]
      todo: DayAnalysis['todos'][0]
    }
  | null => {
  const times = [
    ...formulaFeeds.filter((f) => f.at.startsWith(dateKey)).map((f) => f.at),
    ...breastFeeds.filter((f) => f.at.startsWith(dateKey)).map((f) => f.at),
  ]
    .map((t) => parseISO(t).getTime())
    .sort((a, b) => a - b)
  if (times.length < 2) return null
  let maxGap = 0
  for (let i = 1; i < times.length; i += 1) {
    const gap = (times[i] - times[i - 1]) / 60000
    if (gap > maxGap) maxGap = gap
  }
  if (maxGap > 5 * 60 && avgPrev > 100 && totalLiquids < avgPrev * 0.85) {
    return {
      anomaly: {
        id: 'long-gap',
        title: '喂养间隔异常拉长',
        detail:
          '今日最长两餐间隔过长，且总奶量较前段日期偏低，需留意是否进入厌奶或不适。',
      },
      todo: {
        id: 't-gap',
        title: '建议记录清醒时长与饥饿信号，避免过度强喂。',
        severity: 'watch',
      },
    }
  }
  return null
}

export const seriesForTrend = (
  dayKeys: string[],
  formulaFeeds: FormulaFeedRecord[],
  breastFeeds: BreastFeedRecord[],
  sleeps: SleepRecord[],
  diapers: DiaperRecord[],
): { key: string; totalMl: number; sleepHours: number; diaperCount: number }[] => {
  return dayKeys.map((k) => {
    const agg = buildDayAggregate(
      k,
      formulaFeeds,
      breastFeeds,
      sleeps,
      diapers,
    )
    const bml = estimatedBreastMl(breastFeeds.filter((b) => b.at.startsWith(k)))
    return {
      key: k,
      totalMl: Math.round(agg.totalFormulaMl + bml),
      sleepHours: Math.round((agg.totalSleepMinutes / 60) * 10) / 10,
      diaperCount: agg.wetCount + agg.poopCount,
    }
  })
}
