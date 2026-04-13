export type TodoSeverity = 'info' | 'watch' | 'urgent'

export type AnalysisTodo = {
  id: string
  title: string
  severity: TodoSeverity
}

export type AnalysisAnomaly = {
  id: string
  title: string
  detail: string
  probability?: number
}

export type DayAnalysis = {
  dateKey: string
  overallOk: boolean
  summaryLine: string
  percentileHints: string[]
  anomalies: AnalysisAnomaly[]
  todos: AnalysisTodo[]
  disclaimer: string
}

export type DayAggregate = {
  dateKey: string
  totalFormulaMl: number
  breastSessions: number
  totalSleepMinutes: number
  wetCount: number
  poopCount: number
}
