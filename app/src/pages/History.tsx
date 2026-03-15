import { useEffect, useState } from 'react'
import { useI18n } from '@/context/I18nContext'
import { db } from '@/lib/db'
import type { WorkoutSession, LoggedSet, Exercise } from '@/lib/db/schema'

interface SessionWithSets extends WorkoutSession {
  sets: LoggedSet[]
  exercises: Exercise[]
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

function formatDuration(start: number, end: number): string {
  const diffMin = Math.round((end - start) / 60000)
  if (diffMin < 60) return `${diffMin} min`
  const h = Math.floor(diffMin / 60)
  const m = diffMin % 60
  return `${h}h ${m}min`
}

export function History() {
  const { t } = useI18n()
  const [sessions, setSessions] = useState<SessionWithSets[]>([])
  const [expanded, setExpanded] = useState<string | null>(null)
  const [filterExercise, setFilterExercise] = useState('')
  const [exercises, setExercises] = useState<Exercise[]>([])

  useEffect(() => {
    const load = async () => {
      const allSessions = await db.sessions
        .filter((s) => !!s.finishedAt)
        .toArray()
      allSessions.sort((a, b) => b.startedAt - a.startedAt)

      const allExercises = await db.exercises.toArray()
      setExercises(allExercises)
      const exMap = Object.fromEntries(allExercises.map((e) => [e.id, e]))

      const enriched: SessionWithSets[] = await Promise.all(
        allSessions.map(async (session) => {
          const sets = await db.loggedSets.where('sessionId').equals(session.id).toArray()
          const exerciseIds = [...new Set(sets.map((s) => s.exerciseId))]
          const sessionExercises = exerciseIds.map((id) => exMap[id]).filter(Boolean) as Exercise[]
          return { ...session, sets, exercises: sessionExercises }
        }),
      )
      setSessions(enriched)
    }
    void load()
  }, [])

  const filterExerciseId = filterExercise
    ? exercises.find((e) => e.id === filterExercise)?.id
    : undefined

  const filtered = filterExerciseId
    ? sessions.filter((s) => s.sets.some((set) => set.exerciseId === filterExerciseId))
    : sessions

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{t('history.title')}</h1>

      {/* Filter */}
      <select
        value={filterExercise}
        onChange={(e) => setFilterExercise(e.target.value)}
        style={{
          height: 48,
          padding: '0 16px',
          borderRadius: 12,
          border: 'none',
          background: 'var(--surface)',
          color: 'var(--text)',
          fontSize: 15,
          outline: 'none',
        }}
      >
        <option value="">{t('history.allExercises')}</option>
        {exercises.map((e) => (
          <option key={e.id} value={e.id}>{e.name}</option>
        ))}
      </select>

      {/* Sessions list */}
      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--text2)', padding: '40px 0' }}>
          {t('history.noSessions')}
        </div>
      )}

      {filtered.map((session) => {
        const isExpanded = expanded === session.id
        const completedSets = session.sets.filter((s) => s.reps > 0)

        return (
          <div
            key={session.id}
            style={{
              background: 'var(--surface)',
              borderRadius: 16,
              overflow: 'hidden',
            }}
          >
            {/* Session header */}
            <button
              onPointerDown={(e) => {
                e.preventDefault()
                setExpanded(isExpanded ? null : session.id)
              }}
              style={{
                width: '100%',
                padding: '14px 16px',
                background: 'transparent',
                border: 'none',
                color: 'var(--text)',
                cursor: 'pointer',
                textAlign: 'left',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                minHeight: 48,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 700, fontSize: 16 }}>{session.name}</span>
                <span style={{ color: 'var(--text2)', fontSize: 18 }}>{isExpanded ? '▲' : '▼'}</span>
              </div>
              <div style={{ color: 'var(--text2)', fontSize: 13 }}>{formatDate(session.startedAt)}</div>
              <div style={{ display: 'flex', gap: 16, fontSize: 13 }}>
                <span>
                  <span style={{ color: 'var(--accent)', fontWeight: 700 }}>{completedSets.length}</span>
                  {' '}{t('history.sets')}
                </span>
                {session.totalVolume && session.totalVolume > 0 && (
                  <span>
                    <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                      {Math.round(session.totalVolume / 1000 * 10) / 10}t
                    </span>
                    {' '}{t('history.volume')}
                  </span>
                )}
                {session.finishedAt && (
                  <span style={{ color: 'var(--text2)' }}>
                    {formatDuration(session.startedAt, session.finishedAt)}
                  </span>
                )}
              </div>
            </button>

            {/* Expanded detail */}
            {isExpanded && (
              <div
                style={{
                  borderTop: '1px solid var(--surface2)',
                  padding: '12px 16px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                {session.exercises.map((ex) => {
                  const exSets = completedSets.filter((s) => s.exerciseId === ex.id)
                  return (
                    <div key={ex.id}>
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6, color: 'var(--text)' }}>
                        {ex.name}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {exSets.map((s, i) => (
                          <div
                            key={s.id}
                            style={{
                              display: 'flex',
                              gap: 8,
                              fontSize: 13,
                              color: 'var(--text2)',
                            }}
                          >
                            <span style={{ minWidth: 20 }}>{i + 1}.</span>
                            <span style={{ color: 'var(--text)', fontWeight: 600 }}>{s.weight}kg × {s.reps}</span>
                            {s.rpe && <span>RPE {s.rpe}</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
