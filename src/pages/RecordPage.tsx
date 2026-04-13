import { useMemo, useState, type FormEvent } from 'react'
import { format, parseISO } from 'date-fns'
import { Card } from '../components/Card'
import { useAppStore } from '../store/useAppStore'
import { sleepDurationMinutes, toDateKey } from '../lib/dates'
import type { BreastSatisfaction, DiaperType } from '../types/models'

type TabId = 'formula' | 'breast' | 'sleep' | 'diaper' | 'note'

const tabs: { id: TabId; label: string }[] = [
  { id: 'formula', label: '配方奶' },
  { id: 'breast', label: '母乳' },
  { id: 'sleep', label: '睡眠' },
  { id: 'diaper', label: '尿布' },
  { id: 'note', label: '笔记' },
]

const toLocalInputValue = (d: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const fromLocalInput = (v: string): string => {
  return new Date(v).toISOString()
}

export const RecordPage = () => {
  const [tab, setTab] = useState<TabId>('formula')

  return (
    <div className="flex flex-col gap-4">
      <Card title="快速记录" subtitle="极简录入 · 可随时补记">
        <div
          className="mb-4 flex flex-wrap gap-2"
          role="tablist"
          aria-label="记录类型"
        >
          {tabs.map((t) => {
            const selected = tab === t.id
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={selected}
                className={[
                  'rounded-full px-3 py-1.5 text-sm font-medium transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600',
                  selected
                    ? 'bg-brand-600 text-white'
                    : 'bg-sand-100 text-ink-700 hover:bg-sand-200',
                ].join(' ')}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            )
          })}
        </div>

        {tab === 'formula' && <FormulaPanel />}
        {tab === 'breast' && <BreastPanel />}
        {tab === 'sleep' && <SleepPanel />}
        {tab === 'diaper' && <DiaperPanel />}
        {tab === 'note' && <NotePanel />}
      </Card>
    </div>
  )
}

const FormulaPanel = () => {
  const add = useAppStore((s) => s.addFormulaFeed)
  const showToast = useAppStore((s) => s.showToast)
  const list = useAppStore((s) => s.formulaFeeds)
  const remove = useAppStore((s) => s.removeFormulaFeed)

  const [at, setAt] = useState(() => toLocalInputValue(new Date()))
  const [amount, setAmount] = useState('180')

  const todayKey = toDateKey(new Date().toISOString())
  const todayList = useMemo(
    () =>
      [...list]
        .filter((x) => toDateKey(x.at) === todayKey)
        .sort((a, b) => b.at.localeCompare(a.at)),
    [list, todayKey],
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const ml = Number(amount)
    if (!Number.isFinite(ml) || ml <= 0 || ml > 500) {
      showToast('请输入合理的奶量（1–500 ml）', 'error')
      return
    }
    if (!at) {
      showToast('请选择时间', 'error')
      return
    }
    add({ at: fromLocalInput(at), amountMl: Math.round(ml) })
    showToast('已保存配方奶记录')
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium text-ink-900" htmlFor="formula-time">
            时间
          </label>
          <input
            id="formula-time"
            type="datetime-local"
            value={at}
            onChange={(e) => setAt(e.target.value)}
            className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-900" htmlFor="formula-ml">
            奶量（ml）
          </label>
          <input
            id="formula-ml"
            inputMode="numeric"
            type="number"
            min={1}
            max={500}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
            required
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          aria-label="保存配方奶记录"
        >
          保存
        </button>
      </form>
      <div>
        <p className="mb-2 text-sm font-medium text-ink-900">今日记录</p>
        <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
          {todayList.length === 0 && (
            <li className="text-ink-700/70">暂无</li>
          )}
          {todayList.map((r) => (
            <li
              key={r.id}
              className="flex items-center justify-between rounded-lg bg-sand-100 px-3 py-2"
            >
              <span>
                {format(parseISO(r.at), 'HH:mm')} · {r.amountMl} ml
              </span>
              <button
                type="button"
                className="text-xs text-danger-700 underline"
                onClick={() => remove(r.id)}
                aria-label={`删除 ${format(parseISO(r.at), 'HH:mm')} 的配方奶记录`}
              >
                删除
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const BreastPanel = () => {
  const add = useAppStore((s) => s.addBreastFeed)
  const showToast = useAppStore((s) => s.showToast)
  const list = useAppStore((s) => s.breastFeeds)
  const remove = useAppStore((s) => s.removeBreastFeed)

  const [at, setAt] = useState(() => toLocalInputValue(new Date()))
  const [side, setSide] = useState<'left' | 'right'>('left')
  const [durationMin, setDurationMin] = useState('15')
  const [satisfaction, setSatisfaction] = useState<BreastSatisfaction>('good')

  const todayKey = toDateKey(new Date().toISOString())
  const todayList = useMemo(
    () =>
      [...list]
        .filter((x) => toDateKey(x.at) === todayKey)
        .sort((a, b) => b.at.localeCompare(a.at)),
    [list, todayKey],
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const d = Number(durationMin)
    if (!Number.isFinite(d) || d <= 0 || d > 120) {
      showToast('请输入合理的持续时长（1–120 分钟）', 'error')
      return
    }
    add({
      at: fromLocalInput(at),
      side,
      durationMin: Math.round(d),
      satisfaction,
    })
    showToast('已保存母乳喂养记录')
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium text-ink-900" htmlFor="breast-time">
            时间
          </label>
          <input
            id="breast-time"
            type="datetime-local"
            value={at}
            onChange={(e) => setAt(e.target.value)}
            className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
          />
        </div>
        <fieldset>
          <legend className="text-sm font-medium text-ink-900">单侧</legend>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-sm ${side === 'left' ? 'bg-feed-500 text-white' : 'bg-sand-100'}`}
              onClick={() => setSide('left')}
              aria-pressed={side === 'left'}
            >
              左乳
            </button>
            <button
              type="button"
              className={`rounded-full px-3 py-1.5 text-sm ${side === 'right' ? 'bg-feed-500 text-white' : 'bg-sand-100'}`}
              onClick={() => setSide('right')}
              aria-pressed={side === 'right'}
            >
              右乳
            </button>
          </div>
        </fieldset>
        <div>
          <label className="block text-sm font-medium text-ink-900" htmlFor="breast-dur">
            持续时长（分钟）
          </label>
          <input
            id="breast-dur"
            type="number"
            inputMode="numeric"
            min={1}
            max={120}
            value={durationMin}
            onChange={(e) => setDurationMin(e.target.value)}
            className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-900" htmlFor="breast-sat">
            宝宝状态
          </label>
          <select
            id="breast-sat"
            value={satisfaction}
            onChange={(e) =>
              setSatisfaction(e.target.value as BreastSatisfaction)
            }
            className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
          >
            <option value="good">满足</option>
            <option value="ok">一般</option>
            <option value="poor">不满足</option>
          </select>
        </div>
        <button
          type="submit"
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          aria-label="保存母乳喂养记录"
        >
          保存
        </button>
      </form>
      <div>
        <p className="mb-2 text-sm font-medium text-ink-900">今日记录</p>
        <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
          {todayList.length === 0 && (
            <li className="text-ink-700/70">暂无</li>
          )}
          {todayList.map((r) => (
            <li
              key={r.id}
              className="flex items-center justify-between rounded-lg bg-sand-100 px-3 py-2"
            >
              <span>
                {format(parseISO(r.at), 'HH:mm')} ·{' '}
                {r.side === 'left' ? '左' : '右'} · {r.durationMin} 分钟 ·{' '}
                {r.satisfaction === 'good'
                  ? '满足'
                  : r.satisfaction === 'ok'
                    ? '一般'
                    : '不满足'}
              </span>
              <button
                type="button"
                className="text-xs text-danger-700 underline"
                onClick={() => remove(r.id)}
                aria-label="删除该条母乳记录"
              >
                删除
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const SleepPanel = () => {
  const add = useAppStore((s) => s.addSleep)
  const showToast = useAppStore((s) => s.showToast)
  const list = useAppStore((s) => s.sleeps)
  const remove = useAppStore((s) => s.removeSleep)

  const now = new Date()
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)
  const [start, setStart] = useState(() => toLocalInputValue(oneHourAgo))
  const [end, setEnd] = useState(() => toLocalInputValue(now))

  const todayKey = toDateKey(new Date().toISOString())
  const todayList = useMemo(
    () =>
      [...list]
        .filter((x) => toDateKey(x.fellAsleepAt) === todayKey)
        .sort((a, b) => b.fellAsleepAt.localeCompare(a.fellAsleepAt)),
    [list, todayKey],
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const fa = fromLocalInput(start)
    const wo = fromLocalInput(end)
    if (new Date(wo).getTime() <= new Date(fa).getTime()) {
      showToast('醒来时间应晚于入睡时间', 'error')
      return
    }
    add({ fellAsleepAt: fa, wokeAt: wo })
    showToast('已保存睡眠记录')
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium text-ink-900" htmlFor="sleep-start">
            入睡时间
          </label>
          <input
            id="sleep-start"
            type="datetime-local"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-900" htmlFor="sleep-end">
            醒来时间
          </label>
          <input
            id="sleep-end"
            type="datetime-local"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-sleep-500 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sleep-500"
          aria-label="保存睡眠记录"
        >
          保存
        </button>
      </form>
      <div>
        <p className="mb-2 text-sm font-medium text-ink-900">今日小睡</p>
        <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
          {todayList.length === 0 && (
            <li className="text-ink-700/70">暂无</li>
          )}
          {todayList.map((r) => {
            const mins = sleepDurationMinutes(r.fellAsleepAt, r.wokeAt)
            return (
              <li
                key={r.id}
                className="flex items-center justify-between rounded-lg bg-sleep-100 px-3 py-2"
              >
                <span>
                  {format(parseISO(r.fellAsleepAt), 'HH:mm')} —{' '}
                  {format(parseISO(r.wokeAt), 'HH:mm')} · {mins} 分钟
                </span>
                <button
                  type="button"
                  className="text-xs text-danger-700 underline"
                  onClick={() => remove(r.id)}
                  aria-label="删除该条睡眠记录"
                >
                  删除
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

const DiaperPanel = () => {
  const add = useAppStore((s) => s.addDiaper)
  const showToast = useAppStore((s) => s.showToast)
  const list = useAppStore((s) => s.diapers)
  const remove = useAppStore((s) => s.removeDiaper)

  const todayKey = toDateKey(new Date().toISOString())
  const todayList = useMemo(
    () =>
      [...list]
        .filter((x) => toDateKey(x.at) === todayKey)
        .sort((a, b) => b.at.localeCompare(a.at)),
    [list, todayKey],
  )

  const handleQuick = (type: DiaperType) => {
    add({ at: new Date().toISOString(), type })
    showToast(type === 'wet' ? '已记录换尿不湿（湿）' : '已记录大便')
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="flex flex-col gap-3">
        <p className="text-sm text-ink-700">
          点按即可用当前时间记录（对应 PDF：💧 很湿尿不湿 / 💩 大便）。
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl bg-sky-100 px-5 py-4 text-2xl shadow-sm hover:bg-sky-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            aria-label="记录换尿不湿，尿不湿很湿"
            onClick={() => handleQuick('wet')}
          >
            💧
          </button>
          <button
            type="button"
            className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-2xl bg-amber-100 px-5 py-4 text-2xl shadow-sm hover:bg-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            aria-label="记录大便"
            onClick={() => handleQuick('poop')}
          >
            💩
          </button>
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-ink-900">今日记录</p>
        <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
          {todayList.length === 0 && (
            <li className="text-ink-700/70">暂无</li>
          )}
          {todayList.map((r) => (
            <li
              key={r.id}
              className="flex items-center justify-between rounded-lg bg-sand-100 px-3 py-2"
            >
              <span>
                {format(parseISO(r.at), 'HH:mm')} ·{' '}
                {r.type === 'wet' ? '尿不湿(湿)' : '大便'}
              </span>
              <button
                type="button"
                className="text-xs text-danger-700 underline"
                onClick={() => remove(r.id)}
                aria-label="删除该条尿布记录"
              >
                删除
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

const NotePanel = () => {
  const add = useAppStore((s) => s.addNote)
  const showToast = useAppStore((s) => s.showToast)
  const list = useAppStore((s) => s.notes)
  const remove = useAppStore((s) => s.removeNote)

  const [at, setAt] = useState(() => toLocalInputValue(new Date()))
  const [text, setText] = useState('')

  const todayKey = toDateKey(new Date().toISOString())
  const todayList = useMemo(
    () =>
      [...list]
        .filter((x) => toDateKey(x.at) === todayKey)
        .sort((a, b) => b.at.localeCompare(a.at)),
    [list, todayKey],
  )

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (t.length < 1) {
      showToast('请输入内容', 'error')
      return
    }
    add({ at: fromLocalInput(at), text: t })
    setText('')
    showToast('已保存笔记')
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium text-ink-900" htmlFor="note-time">
            时间
          </label>
          <input
            id="note-time"
            type="datetime-local"
            value={at}
            onChange={(e) => setAt(e.target.value)}
            className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-900" htmlFor="note-text">
            自由记录
          </label>
          <textarea
            id="note-text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            placeholder="例如：宝宝会翻身了、抬头更稳了……"
            className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
          aria-label="保存笔记"
        >
          保存
        </button>
      </form>
      <div>
        <p className="mb-2 text-sm font-medium text-ink-900">今日笔记</p>
        <ul className="max-h-64 space-y-2 overflow-y-auto text-sm">
          {todayList.length === 0 && (
            <li className="text-ink-700/70">暂无</li>
          )}
          {todayList.map((r) => (
            <li
              key={r.id}
              className="rounded-lg bg-sand-100 px-3 py-2"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="whitespace-pre-wrap text-ink-900">{r.text}</p>
                <button
                  type="button"
                  className="shrink-0 text-xs text-danger-700 underline"
                  onClick={() => remove(r.id)}
                  aria-label="删除该条笔记"
                >
                  删除
                </button>
              </div>
              <p className="mt-1 text-xs text-ink-700/70">
                {format(parseISO(r.at), 'HH:mm')}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
