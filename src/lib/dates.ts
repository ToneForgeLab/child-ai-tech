import {
  differenceInMinutes,
  eachDayOfInterval,
  format,
  isBefore,
  parseISO,
  startOfDay,
  subDays,
} from 'date-fns'

export const toDateKey = (iso: string): string => {
  return format(parseISO(iso), 'yyyy-MM-dd')
}

export const sleepDurationMinutes = (
  fellAsleepAt: string,
  wokeAt: string,
): number => {
  const start = parseISO(fellAsleepAt)
  const end = parseISO(wokeAt)
  if (!isBefore(start, end)) return 0
  return differenceInMinutes(end, start)
}

export const getLastNDayKeys = (n: number, endDate: Date): string[] => {
  const end = startOfDay(endDate)
  const start = subDays(end, n - 1)
  return eachDayOfInterval({ start, end }).map((d) => format(d, 'yyyy-MM-dd'))
}

/** 简化整月龄：用于规则阈值 */
export const approximateMonthAge = (birthDateIso: string, ref: Date): number => {
  const birth = parseISO(birthDateIso)
  let m =
    (ref.getFullYear() - birth.getFullYear()) * 12 +
    (ref.getMonth() - birth.getMonth())
  if (ref.getDate() < birth.getDate()) m -= 1
  return Math.max(0, m)
}
