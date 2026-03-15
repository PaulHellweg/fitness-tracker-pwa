import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useI18n } from '@/context/I18nContext'
import { useWorkout } from '@/context/WorkoutContext'
import { db } from '@/lib/db'
import { SetLogger } from '@/components/workout/SetLogger'
import { RestTimer } from '@/components/workout/RestTimer'
import type { Exercise } from '@/lib/db/schema'

interface ExerciseGroup {
  exercise: Exercise
  sets: ReturnType<typeof useWorkout>['activeSession'] extends null ? never : NonNullable<ReturnType<typeof useWorkout>['activeSession']>['sets']
}

export function Workout() {
  const { t } = useI18n()
  const navigate = useNavigate()
  const { activeSession, isActive, finishWorkout, addSet } = useWorkout()
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [allExercises, setAllExercises] = useState<Exercise[]>([])
  const [showExercisePicker, setShowExercisePicker] = useState(false)
  const [showFinishConfirm, setShowFinishConfirm] = useState(false)
  const [showTimerFor, setShowTimerFor] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [settings, setSettings] = useState({ defaultRestDuration: 90, autoStartTimer: true })

  useEffect(() => {
    db.settings.get('settings').then((s) => {
      if (s) setSettings({ defaultRestDuration: s.defaultRestDuration, autoStartTimer: s.autoStartTimer })
    }).catch(() => {})
  }, [])

  useEffect(() => {
    if (!isActive) return
    const sessionSets = activeSession?.sets ?? []
    const exerciseIds = [...new Set(sessionSets.map((s) => s.exerciseId))]
    if (exerciseIds.length === 0) { setExercises([]); return }
    db.exercises.bulkGet(exerciseIds).then((exs) => {
      setExercises(exs.filter(Boolean) as Exercise[])
    }).catch(() => {})
  }, [activeSession?.sets, isActive])

  useEffect(() => {
    db.exercises.toArray().then(setAllExercises).catch(() => {})
  }, [])

  const filteredExercises = allExercises.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase()),
  )

  const handleFinish = async () => {
    await finishWorkout()
    navigate('/')
  }

  const handleAddExerciseToSet = async (exerciseId: string) => {
    setShowExercisePicker(false)
    // Add a placeholder — user logs via SetLogger
    const existingSets = activeSession?.sets.filter((s) => s.exerciseId === exerciseId) ?? []
    const setNumber = existingSets.length + 1
    await addSet({
      exerciseId,
      setNumber,
      weight: 0,
      reps: 0,
      isWarmup: false,
    })
  }

  if (!isActive) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60svh',
          gap: 20,
          padding: 24,
        }}
      >
        <div style={{ color: 'var(--text2)', fontSize: 18, textAlign: 'center' }}>
          {t('workout.noActiveSession')}
        </div>
        <button
          onPointerDown={(e) => { e.preventDefault(); navigate('/') }}
          style={{
            height: 56,
            padding: '0 32px',
            borderRadius: 12,
            border: 'none',
            background: 'var(--accent)',
            color: 'var(--black)',
            fontSize: 17,
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          {t('workout.startNewWorkout')}
        </button>
      </div>
    )
  }

  // Group sets by exerciseId
  const exerciseGroups: ExerciseGroup[] = exercises.map((ex) => ({
    exercise: ex,
    sets: (activeSession?.sets ?? []).filter((s) => s.exerciseId === ex.id),
  }))

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800 }}>
          {activeSession?.name ?? t('workout.active')}
        </h1>
        <button
          onPointerDown={(e) => { e.preventDefault(); setShowFinishConfirm(true) }}
          style={{
            height: 40,
            padding: '0 16px',
            borderRadius: 10,
            border: '2px solid var(--danger)',
            background: 'transparent',
            color: 'var(--danger)',
            fontWeight: 700,
            fontSize: 14,
            cursor: 'pointer',
          }}
        >
          {t('workout.finish')}
        </button>
      </div>

      {/* Exercise groups */}
      {exerciseGroups.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            color: 'var(--text2)',
            padding: '40px 0',
          }}
        >
          {t('workout.noExercises')}
        </div>
      )}

      {exerciseGroups.map(({ exercise, sets }) => {
        const completedSets = sets.filter((s) => s.reps > 0)
        return (
          <div
            key={exercise.id}
            style={{
              background: 'var(--surface)',
              borderRadius: 16,
              padding: 16,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {/* Exercise header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 17 }}>{exercise.name}</div>
                <div style={{ color: 'var(--text2)', fontSize: 12 }}>{exercise.muscleGroup}</div>
              </div>
              <button
                onPointerDown={(e) => {
                  e.preventDefault()
                  setShowTimerFor(showTimerFor === exercise.id ? null : exercise.id)
                }}
                style={{
                  minWidth: 48,
                  height: 40,
                  borderRadius: 10,
                  border: '2px solid var(--surface2)',
                  background: 'transparent',
                  color: 'var(--text2)',
                  fontSize: 13,
                  cursor: 'pointer',
                }}
              >
                ⏱
              </button>
            </div>

            {/* Logged sets */}
            {completedSets.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {completedSets.map((s, i) => (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      gap: 12,
                      padding: '8px 12px',
                      background: 'var(--surface2)',
                      borderRadius: 8,
                      fontSize: 14,
                      alignItems: 'center',
                    }}
                  >
                    <span style={{ color: 'var(--text2)', minWidth: 24 }}>{i + 1}</span>
                    <span style={{ fontWeight: 700 }}>{s.weight}kg</span>
                    <span style={{ color: 'var(--text2)' }}>×</span>
                    <span style={{ fontWeight: 700 }}>{s.reps}</span>
                    {s.rpe && <span style={{ marginLeft: 'auto', color: 'var(--text2)' }}>RPE {s.rpe}</span>}
                  </div>
                ))}
              </div>
            )}

            {/* Rest timer inline */}
            {showTimerFor === exercise.id && (
              <RestTimer
                initialSeconds={settings.defaultRestDuration}
                autoStart={settings.autoStartTimer && completedSets.length > 0}
                onComplete={() => setShowTimerFor(null)}
              />
            )}

            {/* Set logger */}
            <SetLogger
              exerciseId={exercise.id}
              setNumber={completedSets.length + 1}
              onSaved={() => {
                if (settings.autoStartTimer) setShowTimerFor(exercise.id)
              }}
              defaultWeight={completedSets[completedSets.length - 1]?.weight}
              defaultReps={completedSets[completedSets.length - 1]?.reps}
            />
          </div>
        )
      })}

      {/* Add exercise */}
      <button
        onPointerDown={(e) => { e.preventDefault(); setShowExercisePicker(true) }}
        style={{
          width: '100%',
          height: 56,
          borderRadius: 12,
          border: '2px dashed var(--surface2)',
          background: 'transparent',
          color: 'var(--accent)',
          fontSize: 16,
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        + {t('workout.addExercise')}
      </button>

      {/* Exercise picker modal */}
      {showExercisePicker && (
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
          onPointerDown={() => setShowExercisePicker(false)}
        >
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: '16px 16px 0 0',
              padding: 20,
              maxHeight: '80svh',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div style={{ fontWeight: 700, fontSize: 18 }}>{t('workout.addExercise')}</div>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('exercises.search')}
              style={{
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
            <div style={{ overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredExercises.map((ex) => (
                <button
                  key={ex.id}
                  onPointerDown={(e) => { e.preventDefault(); void handleAddExerciseToSet(ex.id) }}
                  style={{
                    height: 56,
                    padding: '0 16px',
                    borderRadius: 10,
                    border: 'none',
                    background: 'var(--surface2)',
                    color: 'var(--text)',
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: 'pointer',
                    textAlign: 'left',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <span>{ex.name}</span>
                  <span style={{ color: 'var(--text2)', fontSize: 12 }}>{ex.muscleGroup}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Finish confirm modal */}
      {showFinishConfirm && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: 16,
              padding: 24,
              width: '100%',
              maxWidth: 360,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 700 }}>{t('workout.finishConfirm')}</div>
            <button
              onPointerDown={(e) => { e.preventDefault(); void handleFinish() }}
              style={{
                height: 56,
                borderRadius: 12,
                border: 'none',
                background: 'var(--danger)',
                color: '#fff',
                fontSize: 16,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {t('workout.finishYes')}
            </button>
            <button
              onPointerDown={(e) => { e.preventDefault(); setShowFinishConfirm(false) }}
              style={{
                height: 56,
                borderRadius: 12,
                border: '2px solid var(--surface2)',
                background: 'transparent',
                color: 'var(--text)',
                fontSize: 16,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {t('workout.finishNo')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
