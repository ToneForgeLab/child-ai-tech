import { useState, type FormEvent } from 'react'
import { Card } from '../components/Card'
import { useAppStore } from '../store/useAppStore'
import type { Gender } from '../types/models'

export const BabyPage = () => {
  const profile = useAppStore((s) => s.profile)
  const setProfile = useAppStore((s) => s.setProfile)
  const showToast = useAppStore((s) => s.showToast)

  const [babyName, setBabyName] = useState(profile.babyName)
  const [birthDate, setBirthDate] = useState(profile.birthDate)
  const [birthWeightG, setBirthWeightG] = useState(
    profile.birthWeightG != null ? String(profile.birthWeightG) : '',
  )
  const [birthHeightCm, setBirthHeightCm] = useState(
    profile.birthHeightCm != null ? String(profile.birthHeightCm) : '',
  )
  const [currentWeightG, setCurrentWeightG] = useState(
    profile.currentWeightG != null ? String(profile.currentWeightG) : '',
  )
  const [currentHeightCm, setCurrentHeightCm] = useState(
    profile.currentHeightCm != null ? String(profile.currentHeightCm) : '',
  )
  const [gender, setGender] = useState<Gender>(profile.gender)
  const [fullTerm, setFullTerm] = useState(profile.fullTerm)

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!birthDate) {
      showToast('请填写出生日期，便于月龄相关分析', 'error')
      return
    }
    const parseOpt = (v: string): number | null => {
      const n = Number(v)
      return v.trim() === '' || !Number.isFinite(n) ? null : n
    }
    setProfile({
      babyName: babyName.trim(),
      birthDate,
      birthWeightG: parseOpt(birthWeightG),
      birthHeightCm: parseOpt(birthHeightCm),
      currentWeightG: parseOpt(currentWeightG),
      currentHeightCm: parseOpt(currentHeightCm),
      gender,
      fullTerm,
    })
    showToast('档案已保存')
  }

  return (
    <div className="flex flex-col gap-4">
      <Card
        title="宝宝档案"
        subtitle="一次性维护，可随时修改；用于月龄与报告文案（示意）。"
      >
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-ink-900" htmlFor="baby-name">
              昵称
            </label>
            <input
              id="baby-name"
              value={babyName}
              onChange={(e) => setBabyName(e.target.value)}
              className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
              placeholder="例如：小禾"
              autoComplete="nickname"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-ink-900" htmlFor="birth">
              出生日期
            </label>
            <input
              id="birth"
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-ink-900" htmlFor="bw">
              出生体重（克）
            </label>
            <input
              id="bw"
              inputMode="numeric"
              value={birthWeightG}
              onChange={(e) => setBirthWeightG(e.target.value)}
              className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
              placeholder="可选"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-900" htmlFor="bh">
              出生身高（厘米）
            </label>
            <input
              id="bh"
              inputMode="numeric"
              value={birthHeightCm}
              onChange={(e) => setBirthHeightCm(e.target.value)}
              className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
              placeholder="可选"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-900" htmlFor="cw">
              当前体重（克）
            </label>
            <input
              id="cw"
              inputMode="numeric"
              value={currentWeightG}
              onChange={(e) => setCurrentWeightG(e.target.value)}
              className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
              placeholder="可选"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-900" htmlFor="ch">
              当前身高（厘米）
            </label>
            <input
              id="ch"
              inputMode="numeric"
              value={currentHeightCm}
              onChange={(e) => setCurrentHeightCm(e.target.value)}
              className="mt-1 w-full rounded-xl border border-sand-200 px-3 py-2 text-sm"
              placeholder="可选"
            />
          </div>

          <fieldset className="sm:col-span-2">
            <legend className="text-sm font-medium text-ink-900">性别</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(
                [
                  ['male', '男'],
                  ['female', '女'],
                  ['unknown', '暂不填'],
                ] as const
              ).map(([v, label]) => (
                <button
                  key={v}
                  type="button"
                  className={`rounded-full px-3 py-1.5 text-sm ${gender === v ? 'bg-brand-600 text-white' : 'bg-sand-100'}`}
                  onClick={() => setGender(v)}
                  aria-pressed={gender === v}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              id="fullterm"
              type="checkbox"
              checked={fullTerm}
              onChange={(e) => setFullTerm(e.target.checked)}
              className="h-4 w-4 rounded border-sand-300"
            />
            <label htmlFor="fullterm" className="text-sm text-ink-900">
              足月出生
            </label>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full rounded-xl bg-brand-600 px-4 py-3 text-sm font-medium text-white shadow-sm hover:bg-brand-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 sm:w-auto"
              aria-label="保存宝宝档案"
            >
              保存档案
            </button>
          </div>
        </form>
      </Card>
    </div>
  )
}
