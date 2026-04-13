import { format, parseISO } from 'date-fns'
import { Link } from 'react-router-dom'
import { Card } from '../components/Card'
import { useAppStore } from '../store/useAppStore'
import { toDateKey } from '../lib/dates'

export const HomePage = () => {
  const profile = useAppStore((s) => s.profile)
  const formulaFeeds = useAppStore((s) => s.formulaFeeds)
  const breastFeeds = useAppStore((s) => s.breastFeeds)
  const sleeps = useAppStore((s) => s.sleeps)
  const diapers = useAppStore((s) => s.diapers)

  const todayKey = toDateKey(new Date().toISOString())

  const lastFormula = [...formulaFeeds]
    .filter((f) => toDateKey(f.at) === todayKey)
    .sort((a, b) => b.at.localeCompare(a.at))[0]

  const lastBreast = [...breastFeeds]
    .filter((f) => toDateKey(f.at) === todayKey)
    .sort((a, b) => b.at.localeCompare(a.at))[0]

  const lastSleep = [...sleeps]
    .filter((s) => toDateKey(s.fellAsleepAt) === todayKey)
    .sort((a, b) => b.fellAsleepAt.localeCompare(a.fellAsleepAt))[0]

  const lastDiaper = [...diapers]
    .filter((d) => toDateKey(d.at) === todayKey)
    .sort((a, b) => b.at.localeCompare(a.at))[0]

  const babyLabel = profile.babyName.trim() || '宝宝'

  return (
    <div className="flex flex-col gap-4">
      <Card
        title={`${babyLabel} · 今日概览`}
        subtitle={format(new Date(), 'yyyy年M月d日 EEEE')}
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          <SummaryItem
            label="最近一次配方奶"
            value={
              lastFormula
                ? `${format(parseISO(lastFormula.at), 'HH:mm')} · ${lastFormula.amountMl} ml`
                : '今日暂无记录'
            }
          />
          <SummaryItem
            label="最近一次母乳"
            value={
              lastBreast
                ? `${format(parseISO(lastBreast.at), 'HH:mm')} · ${lastBreast.side === 'left' ? '左' : '右'}乳 ${lastBreast.durationMin} 分钟`
                : '今日暂无记录'
            }
          />
          <SummaryItem
            label="最近一次小睡"
            value={
              lastSleep
                ? `${format(parseISO(lastSleep.fellAsleepAt), 'HH:mm')} — ${format(parseISO(lastSleep.wokeAt), 'HH:mm')}`
                : '今日暂无记录'
            }
          />
          <SummaryItem
            label="最近一次尿布"
            value={
              lastDiaper
                ? `${format(parseISO(lastDiaper.at), 'HH:mm')} · ${lastDiaper.type === 'wet' ? '换尿不湿(湿)' : '大便'}`
                : '今日暂无记录'
            }
          />
        </ul>
      </Card>

      <Card title="快速入口" subtitle="数据采集 · 建模分析 · 行动建议（示意）">
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link
            className="inline-flex flex-1 items-center justify-center rounded-xl bg-feed-500 px-4 py-3 text-sm font-medium text-white shadow-sm transition hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-feed-500"
            to="/record"
          >
            去记录
          </Link>
          <Link
            className="inline-flex flex-1 items-center justify-center rounded-xl border border-brand-500 bg-white px-4 py-3 text-sm font-medium text-brand-700 transition hover:bg-brand-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
            to="/reports"
          >
            查看报告
          </Link>
        </div>
      </Card>

      <Card title="产品说明">
        <p className="text-sm leading-relaxed text-ink-700">
          本 Demo 模拟「喂养 / 睡眠 / 大小便」连续记录，并在报告页生成昨日日报、近 7 天与近
          30 天趋势（本地规则引擎，非真实云端 AI）。亦可前往档案页维护宝宝基础信息，用于月龄相关文案。
        </p>
      </Card>
    </div>
  )
}

const SummaryItem = ({ label, value }: { label: string; value: string }) => {
  return (
    <li className="rounded-xl bg-sand-100 px-3 py-2">
      <p className="text-xs text-ink-700/70">{label}</p>
      <p className="mt-1 text-sm font-medium text-ink-900">{value}</p>
    </li>
  )
}
