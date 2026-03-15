import { useEffect, useState } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { nanoid } from 'nanoid'
import { useI18n } from '@/context/I18nContext'
import { db } from '@/lib/db'
import type { Exercise, PersonalRecord, BodyMetric, LoggedSet } from '@/lib/db/schema'

interface ChartPoint { date: string; weight: number }

export function Progress() {
  const { t } = useI18n()
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [selectedId, setSelectedId] = useState<string>('')
  const [chartData, setChartData] = useState<ChartPoint[]>([])
  const [prs, setPrs] = useState<PersonalRecord[]>([])
  const [bodyMetrics, setBodyMetrics] = useState<BodyMetric[]>([])
  const [bodyChartData, setBodyChartData] = useState<{ date: string; weight?: number; bodyFat?: number }[]>([])
  const [newWeight, setNewWeight] = useState('')
  const [newBodyFat, setNewBodyFat] = useState('')

  useEffect(() => {
    db.exercises.toArray().then((exs) => {
      setExercises(exs)
      if (exs.length > 0) setSelectedId(exs[0].id)
    }).catch(() => {})
    loadBodyMetrics()
  }, [])

  const loadBodyMetrics = async () => {
    const metrics = await db.bodyMetrics.orderBy('recordedAt').toArray()
    setBodyMetrics(metrics)
    setBodyChartData(
      metrics.map((m) => ({
        date: new Date(m.recordedAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' }),
        weight: m.weight,
        bodyFat: m.bodyFat,
      })),
    )
  }

  useEffect(() => {
    if (!selectedId) return
    const load = async () => {
      // Get all sets for this exercise
      const sets: LoggedSet[] = await db.loggedSets.where('exerciseId').equals(selectedId).toArray()
      sets.sort((a, b) => a.completedAt - b.completedAt)

      // Build daily max weight
      const byDay: Record<string, number> = {}
      for (const s of sets) {
        if (s.reps === 0) continue
        const day = new Date(s.completedAt).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit' })
        byDay[day] = Math.max(byDay[day] ?? 0, s.weight)
      }
      setChartData(Object.entries(byDay).map(([date, weight]) => ({ date, weight })))

      // PRs
      const exercisePRs = await db.personalRecords.where('exerciseId').equals(selectedId).toArray()
      setPrs(exercisePRs)
    }
    void load()
  }, [selectedId])

  const logBodyMetric = async () => {
    const metric: BodyMetric = {
      id: nanoid(),
      weight: newWeight ? parseFloat(newWeight) : undefined,
      bodyFat: newBodyFat ? parseFloat(newBodyFat) : undefined,
      recordedAt: Date.now(),
    }
    await db.bodyMetrics.add(metric)
    setNewWeight('')
    setNewBodyFat('')
    await loadBodyMetrics()
  }

  const exerciseName = exercises.find((e) => e.id === selectedId)?.name ?? ''

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{t('progress.title')}</h1>

      {/* Exercise selector */}
      <section>
        <div style={{ color: 'var(--text2)', fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
          {t('progress.chart')}
        </div>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          style={{
            width: '100%',
            height: 48,
            padding: '0 16px',
            borderRadius: 12,
            border: 'none',
            background: 'var(--surface)',
            color: 'var(--text)',
            fontSize: 15,
            outline: 'none',
            marginBottom: 16,
          }}
        >
          <option value="">{t('progress.selectExercise')}</option>
          {exercises.map((e) => (
            <option key={e.id} value={e.id}>{e.name}</option>
          ))}
        </select>

        {chartData.length > 0 ? (
          <div style={{ background: 'var(--surface)', borderRadius: 16, padding: '16px 8px 8px' }}>
            <div style={{ fontWeight: 700, fontSize: 15, marginBottom: 8, paddingLeft: 8 }}>
              {exerciseName}
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={chartData}>
                <CartesianGrid stroke="var(--surface2)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tick={{ fill: 'var(--text2)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: 'var(--text2)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--surface2)',
                    border: 'none',
                    borderRadius: 8,
                    color: 'var(--text)',
                  }}
                  formatter={(v) => [`${v as number} kg`, 'Gewicht']}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  stroke="var(--accent)"
                  strokeWidth={2.5}
                  dot={{ fill: 'var(--accent)', r: 3 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          selectedId && (
            <div style={{ color: 'var(--text2)', textAlign: 'center', padding: '24px 0' }}>
              {t('progress.noData')}
            </div>
          )
        )}
      </section>

      {/* PRs */}
      {selectedId && (
        <section>
          <div style={{ color: 'var(--text2)', fontSize: 13, fontWeight: 600, marginBottom: 10 }}>
            {t('progress.prs')}
          </div>
          {prs.length === 0 ? (
            <div style={{ color: 'var(--text2)', textAlign: 'center', padding: '16px 0' }}>
              {t('progress.noPRs')}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {prs.map((pr) => (
                <div
                  key={pr.id}
                  style={{
                    background: 'var(--surface)',
                    borderRadius: 12,
                    padding: '12px 16px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    minHeight: 48,
                  }}
                >
                  <span style={{ color: 'var(--text2)', fontSize: 14 }}>
                    {pr.type === 'weight' ? t('progress.prWeight') : pr.type}
                  </span>
                  <span style={{ fontWeight: 800, fontSize: 20, color: 'var(--accent)' }}>
                    {pr.value}{pr.type === 'weight' ? 'kg' : ''}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Body metrics */}
      <section>
        <div style={{ color: 'var(--text2)', fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
          {t('progress.bodyMetrics')}
        </div>

        {bodyChartData.length > 0 && (
          <div style={{ background: 'var(--surface)', borderRadius: 16, padding: '16px 8px 8px', marginBottom: 16 }}>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={bodyChartData}>
                <CartesianGrid stroke="var(--surface2)" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text2)', fontSize: 11 }} axisLine={false} tickLine={false} width={40} />
                <Tooltip
                  contentStyle={{ background: 'var(--surface2)', border: 'none', borderRadius: 8, color: 'var(--text)' }}
                />
                <Line type="monotone" dataKey="weight" name="Gewicht (kg)" stroke="var(--accent)" strokeWidth={2} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="bodyFat" name="KFA (%)" stroke="#888" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Log form */}
        <div style={{ background: 'var(--surface)', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ fontWeight: 700, fontSize: 15 }}>{t('progress.logMetric')}</div>
          <div style={{ display: 'flex', gap: 12 }}>
            <input
              type="number"
              value={newWeight}
              onChange={(e) => setNewWeight(e.target.value)}
              placeholder={t('progress.weight')}
              step="0.1"
              style={{
                flex: 1,
                height: 48,
                padding: '0 16px',
                borderRadius: 10,
                border: 'none',
                background: 'var(--surface2)',
                color: 'var(--text)',
                fontSize: 16,
                outline: 'none',
              }}
            />
            <input
              type="number"
              value={newBodyFat}
              onChange={(e) => setNewBodyFat(e.target.value)}
              placeholder={t('progress.bodyFat')}
              step="0.1"
              style={{
                flex: 1,
                height: 48,
                padding: '0 16px',
                borderRadius: 10,
                border: 'none',
                background: 'var(--surface2)',
                color: 'var(--text)',
                fontSize: 16,
                outline: 'none',
              }}
            />
          </div>
          <button
            onPointerDown={(e) => { e.preventDefault(); void logBodyMetric() }}
            style={{
              height: 56,
              borderRadius: 12,
              border: 'none',
              background: 'var(--accent)',
              color: 'var(--black)',
              fontSize: 16,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {t('progress.save')}
          </button>
        </div>

        {/* Recent metrics */}
        {bodyMetrics.length > 0 && (
          <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {bodyMetrics.slice(-5).reverse().map((m) => (
              <div
                key={m.id}
                style={{
                  background: 'var(--surface)',
                  borderRadius: 10,
                  padding: '10px 16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  minHeight: 48,
                }}
              >
                <span style={{ color: 'var(--text2)', fontSize: 13 }}>
                  {new Date(m.recordedAt).toLocaleDateString('de-DE')}
                </span>
                <div style={{ display: 'flex', gap: 16 }}>
                  {m.weight && <span style={{ fontWeight: 700 }}>{m.weight} kg</span>}
                  {m.bodyFat && <span style={{ color: 'var(--text2)', fontWeight: 600 }}>{m.bodyFat}% KFA</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
