import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '@/context/I18nContext'
import { useWorkout } from '@/context/WorkoutContext'
import { db } from '@/lib/db'
import type { WorkoutSession, WorkoutTemplate, TrainingPlan } from '@/lib/db/schema'

function getWeekStart() {
  const now = new Date()
  const day = now.getDay()
  const diff = now.getDate() - day + (day === 0 ? -6 : 1) // Monday
  const monday = new Date(now.setDate(diff))
  monday.setHours(0, 0, 0, 0)
  return monday.getTime()
}

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const

export function Dashboard() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { startWorkout, isActive } = useWorkout()
  const [sessions, setSessions] = useState<WorkoutSession[]>([])
  const [activePlan, setActivePlan] = useState<TrainingPlan | null>(null)
  const [todayTemplate, setTodayTemplate] = useState<WorkoutTemplate | null>(null)
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([])
  const [showPicker, setShowPicker] = useState(false)

  useEffect(() => {
    const load = async () => {
      const weekStart = getWeekStart()
      const allSessions = await db.sessions.where('startedAt').above(weekStart).toArray()
      setSessions(allSessions)

      const plan = await db.plans.filter((p) => p.isActive).first()
      if (plan) {
        setActivePlan(plan)
        const todayKey = WEEKDAYS[new Date().getDay()]
        const templateId = plan.schedule[todayKey]
        if (templateId) {
          const tmpl = await db.templates.get(templateId)
          setTodayTemplate(tmpl ?? null)
        }
      }

      const tmpls = await db.templates.toArray()
      setTemplates(tmpls)
    }
    void load()
  }, [])

  const weekVolume = sessions.reduce((acc, s) => acc + (s.totalVolume ?? 0), 0)

  const handleStart = async (name: string, templateId?: string) => {
    await startWorkout(name, templateId)
    navigate('/workout')
  }

  const handleRepeatLast = async () => {
    const finished = sessions.filter((s) => s.finishedAt).sort((a, b) => b.startedAt - a.startedAt)
    const last = finished[0]
    if (last) {
      await handleStart(last.name, last.templateId)
    } else {
      await handleStart(t('workout.active'))
    }
  }

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800, color: 'var(--text)' }}>
        {t('dashboard.title')}
      </h1>

      {/* Today's workout */}
      {activePlan && (
        <div
          style={{
            background: 'var(--surface)',
            borderRadius: 16,
            padding: 16,
          }}
        >
          <div style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 8 }}>{t('dashboard.todayWorkout')}</div>
          {todayTemplate ? (
            <>
              <div style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>{todayTemplate.name}</div>
              <div style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 12 }}>
                {todayTemplate.exercises.length} Übungen
              </div>
              {!isActive && (
                <button
                  onPointerDown={(e) => { e.preventDefault(); void handleStart(todayTemplate.name, todayTemplate.id) }}
                  style={{
                    width: '100%',
                    height: 56,
                    borderRadius: 12,
                    border: 'none',
                    background: 'var(--accent)',
                    color: 'var(--black)',
                    fontSize: 18,
                    fontWeight: 800,
                    cursor: 'pointer',
                  }}
                >
                  {t('dashboard.startWorkout')}
                </button>
              )}
            </>
          ) : (
            <div style={{ color: 'var(--text2)' }}>{t('dashboard.noWorkoutToday')}</div>
          )}
        </div>
      )}

      {/* Main CTA */}
      {!isActive && (
        <button
          onPointerDown={(e) => { e.preventDefault(); setShowPicker(true) }}
          style={{
            width: '100%',
            height: 56,
            borderRadius: 12,
            border: 'none',
            background: 'var(--accent)',
            color: 'var(--black)',
            fontSize: 18,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          {t('dashboard.startWorkout')}
        </button>
      )}

      {isActive && (
        <button
          onPointerDown={(e) => { e.preventDefault(); navigate('/workout') }}
          style={{
            width: '100%',
            height: 56,
            borderRadius: 12,
            border: '2px solid var(--accent)',
            background: 'transparent',
            color: 'var(--accent)',
            fontSize: 18,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          {t('workout.active')} →
        </button>
      )}

      {/* Repeat last */}
      {!isActive && (
        <button
          onPointerDown={(e) => { e.preventDefault(); void handleRepeatLast() }}
          style={{
            width: '100%',
            height: 48,
            borderRadius: 12,
            border: '2px solid var(--surface2)',
            background: 'transparent',
            color: 'var(--text)',
            fontSize: 15,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          {t('dashboard.repeatLast')}
        </button>
      )}

      {/* Quick stats */}
      <div
        style={{
          background: 'var(--surface)',
          borderRadius: 16,
          padding: 16,
        }}
      >
        <div style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 12 }}>{t('dashboard.quickStats')}</div>
        <div style={{ display: 'flex', gap: 16 }}>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent)' }}>
              {sessions.filter((s) => s.finishedAt).length}
            </div>
            <div style={{ color: 'var(--text2)', fontSize: 12 }}>{t('dashboard.sessionsThisWeek')}</div>
          </div>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: 32, fontWeight: 800, color: 'var(--accent)' }}>
              {weekVolume > 0 ? `${Math.round(weekVolume / 1000)}t` : '–'}
            </div>
            <div style={{ color: 'var(--text2)', fontSize: 12 }}>{t('dashboard.totalVolume')}</div>
          </div>
        </div>
      </div>

      {/* Template picker modal */}
      {showPicker && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-end',
          }}
          onPointerDown={() => setShowPicker(false)}
        >
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: '16px 16px 0 0',
              padding: 20,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              maxHeight: '70svh',
              overflowY: 'auto',
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 4 }}>
              {t('dashboard.selectTemplate')}
            </div>
            <button
              onPointerDown={(e) => { e.preventDefault(); setShowPicker(false); void handleStart(t('workout.active')) }}
              style={{
                height: 56,
                borderRadius: 12,
                border: '2px solid var(--surface2)',
                background: 'transparent',
                color: 'var(--text)',
                fontSize: 16,
                fontWeight: 600,
                cursor: 'pointer',
                textAlign: 'left',
                padding: '0 16px',
              }}
            >
              Freies Training
            </button>
            {templates.map((tmpl) => (
              <button
                key={tmpl.id}
                onPointerDown={(e) => {
                  e.preventDefault()
                  setShowPicker(false)
                  void handleStart(tmpl.name, tmpl.id)
                }}
                style={{
                  height: 56,
                  borderRadius: 12,
                  border: '2px solid var(--surface2)',
                  background: 'transparent',
                  color: 'var(--text)',
                  fontSize: 16,
                  fontWeight: 600,
                  cursor: 'pointer',
                  textAlign: 'left',
                  padding: '0 16px',
                }}
              >
                {tmpl.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
