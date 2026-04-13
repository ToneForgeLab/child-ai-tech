import { useMemo, useState } from 'react'
import { format, parseISO } from 'date-fns'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { Card } from '../components/Card'
import { analyzeDay, seriesForTrend } from '../engine/analyze'
import { getLastNDayKeys } from '../lib/dates'
import { useAppStore } from '../store/useAppStore'

export const ReportsPage = () => {
  const profile = useAppStore((s) => s.profile)
  const formulaFeeds = useAppStore((s) => s.formulaFeeds)
  const breastFeeds = useAppStore((s) => s.breastFeeds)
  const sleeps = useAppStore((s) => s.sleeps)
  const diapers = useAppStore((s) => s.diapers)

  const [reportDate, setReportDate] = useState(() =>
    format(new Date(), 'yyyy-MM-dd'),
  )

  const recentKeys = useMemo(
    () => getLastNDayKeys(40, parseISO(`${reportDate}T23:59:59`)),
    [reportDate],
  )

  const analysis = useMemo(
    () =>
      analyzeDay(
        profile,
        reportDate,
        formulaFeeds,
        breastFeeds,
        sleeps,
        diapers,
        recentKeys,
      ),
    [
      profile,
      reportDate,
      formulaFeeds,
      breastFeeds,
      sleeps,
      diapers,
      recentKeys,
    ],
  )

  const endForTrend = useMemo(
    () => parseISO(`${reportDate}T23:59:59`),
    [reportDate],
  )

  const series7 = useMemo(
    () =>
      seriesForTrend(
        getLastNDayKeys(7, endForTrend),
        formulaFeeds,
        breastFeeds,
        sleeps,
        diapers,
      ),
    [endForTrend, formulaFeeds, breastFeeds, sleeps, diapers],
  )

  const series30 = useMemo(
    () =>
      seriesForTrend(
        getLastNDayKeys(30, endForTrend),
        formulaFeeds,
        breastFeeds,
        sleeps,
        diapers,
      ),
    [endForTrend, formulaFeeds, breastFeeds, sleeps, diapers],
  )

  return (
    <div className="flex flex-col gap-4">
      <Card title="日报（所选日期）" subtitle="本地规则引擎生成的示意分析">
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end">
          <div>
            <label className="block text-sm font-medium text-ink-900" htmlFor="report-date">
              选择日期
            </label>
            <input
              id="report-date"
              type="date"
              value={reportDate}
              onChange={(e) => setReportDate(e.target.value)}
              className="mt-1 rounded-xl border border-sand-200 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div
          className={`mb-4 rounded-xl px-3 py-2 text-sm ${analysis.overallOk ? 'bg-safe-100 text-safe-700' : 'bg-warn-100 text-warn-800'}`}
          role="status"
        >
          {analysis.summaryLine}
        </div>

        <section className="mb-4">
          <h3 className="text-sm font-semibold text-ink-900">现状解析</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-700">
            {analysis.percentileHints.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </section>

        {analysis.anomalies.length > 0 && (
          <section className="mb-4">
            <h3 className="text-sm font-semibold text-ink-900">异常识别</h3>
            <ul className="mt-2 space-y-2">
              {analysis.anomalies.map((a) => (
                <li
                  key={a.id}
                  className="rounded-xl border border-warn-800/20 bg-warn-100/60 px-3 py-2 text-sm"
                >
                  <p className="font-medium text-warn-800">{a.title}</p>
                  <p className="mt-1 text-ink-700">{a.detail}</p>
                  {a.probability != null && (
                    <p className="mt-1 text-xs text-ink-700/80">
                      模型概率约 {Math.round(a.probability * 100)}%（示意）
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {analysis.todos.length > 0 && (
          <section className="mb-4">
            <h3 className="text-sm font-semibold text-ink-900">可执行建议</h3>
            <ul className="mt-2 space-y-2">
              {analysis.todos.map((t) => {
                const cls =
                  t.severity === 'urgent'
                    ? 'border-danger-700/30 bg-danger-100 text-danger-700'
                    : t.severity === 'watch'
                      ? 'border-warn-800/20 bg-warn-100 text-warn-800'
                      : 'border-brand-700/20 bg-brand-50 text-brand-700'
                return (
                  <li key={t.id} className={`rounded-xl border px-3 py-2 text-sm ${cls}`}>
                    {t.title}
                  </li>
                )
              })}
            </ul>
          </section>
        )}

        <p className="text-xs leading-relaxed text-ink-700/80">{analysis.disclaimer}</p>
      </Card>

      <Card title="近 7 天趋势" subtitle="总奶量（含母乳折算）、睡眠时长、尿布次数">
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series7}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ebe0d0" />
              <XAxis dataKey="key" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, borderColor: '#ebe0d0' }}
              />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="totalMl"
                name="总奶量(ml)"
                stroke="#14b8a6"
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="sleepHours"
                name="睡眠(h)"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-4 h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={series7}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ebe0d0" />
              <XAxis dataKey="key" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, borderColor: '#ebe0d0' }}
              />
              <Bar dataKey="diaperCount" name="尿布次数" fill="#fb923c" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card title="近 30 天趋势" subtitle="同上指标，更长窗口">
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={series30}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ebe0d0" />
              <XAxis dataKey="key" tick={{ fontSize: 10 }} interval={4} />
              <YAxis yAxisId="left" tick={{ fontSize: 10 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} />
              <Tooltip
                contentStyle={{ borderRadius: 12, borderColor: '#ebe0d0' }}
              />
              <Legend />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="totalMl"
                name="总奶量(ml)"
                stroke="#14b8a6"
                strokeWidth={2}
                dot={false}
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="sleepHours"
                name="睡眠(h)"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  )
}
