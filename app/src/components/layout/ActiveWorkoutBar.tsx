import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useWorkout } from '@/context/WorkoutContext'
import { useI18n } from '@/context/I18nContext'

function formatElapsed(ms: number): string {
  const totalSec = Math.floor(ms / 1000)
  const h = Math.floor(totalSec / 3600)
  const m = Math.floor((totalSec % 3600) / 60)
  const s = totalSec % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function ActiveWorkoutBar() {
  const { activeSession, isActive } = useWorkout()
  const { t } = useI18n()
  const navigate = useNavigate()
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!isActive || !activeSession) return
    const start = activeSession.startedAt
    const tick = () => setElapsed(Date.now() - start)
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [isActive, activeSession])

  if (!isActive || !activeSession) return null

  const exerciseCount = new Set(activeSession.sets.map((s) => s.exerciseId)).size

  return (
    <button
      onClick={() => navigate('/workout')}
      className="fixed left-0 right-0 z-40 flex items-center justify-between px-4"
      style={{
        bottom: 56,
        height: 48,
        background: 'var(--accent)',
        color: 'var(--black)',
        border: 'none',
        fontWeight: 700,
        fontSize: 14,
        cursor: 'pointer',
        width: '100%',
      }}
    >
      <span>{t('workout.active')}</span>
      <span style={{ fontVariantNumeric: 'tabular-nums' }}>{formatElapsed(elapsed)}</span>
      <span>{exerciseCount} {t('workout.exercises')}</span>
    </button>
  )
}
