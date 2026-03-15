import { useState } from 'react'
import { NumPad } from '@/components/common/NumPad'
import { RPESelector } from './RPESelector'
import { useI18n } from '@/context/I18nContext'
import { useWorkout } from '@/context/WorkoutContext'

interface SetLoggerProps {
  exerciseId: string
  setNumber: number
  onSaved?: () => void
  defaultWeight?: number
  defaultReps?: number
}

type Step = 'weight' | 'reps' | 'rpe'

export function SetLogger({ exerciseId, setNumber, onSaved, defaultWeight = 0, defaultReps = 0 }: SetLoggerProps) {
  const { t } = useI18n()
  const { addSet } = useWorkout()
  const [step, setStep] = useState<Step>('weight')
  const [weight, setWeight] = useState(defaultWeight > 0 ? String(defaultWeight) : '')
  const [reps, setReps] = useState(defaultReps > 0 ? String(defaultReps) : '')
  const [rpe, setRpe] = useState<number | undefined>()
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    const w = parseFloat(weight) || 0
    const r = parseInt(reps, 10) || 0
    if (r === 0) return
    setSaving(true)
    try {
      await addSet({
        exerciseId,
        setNumber,
        weight: w,
        reps: r,
        rpe,
        notes: notes.trim() || undefined,
        isWarmup: false,
      })
      onSaved?.()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      style={{
        background: 'var(--surface)',
        borderRadius: 16,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      {/* Step indicator */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {(['weight', 'reps', 'rpe'] as Step[]).map((s) => (
          <button
            key={s}
            onPointerDown={(e) => { e.preventDefault(); setStep(s) }}
            style={{
              height: 36,
              padding: '0 12px',
              borderRadius: 8,
              border: 'none',
              background: step === s ? 'var(--accent)' : 'var(--surface2)',
              color: step === s ? 'var(--black)' : 'var(--text2)',
              fontWeight: step === s ? 700 : 500,
              fontSize: 13,
              cursor: 'pointer',
            }}
          >
            {t(`workout.${s}`)}
            {s === 'weight' && weight ? ` ${weight}` : ''}
            {s === 'reps' && reps ? ` ${reps}` : ''}
            {s === 'rpe' && rpe ? ` ${rpe}` : ''}
          </button>
        ))}
        <span style={{ marginLeft: 'auto', color: 'var(--text2)', fontSize: 13 }}>
          {t('workout.set')} {setNumber}
        </span>
      </div>

      {/* NumPad for weight */}
      {step === 'weight' && (
        <NumPad
          value={weight}
          onChange={setWeight}
          onConfirm={() => setStep('reps')}
          label={`${t('workout.weight')} (kg)`}
          allowDecimal
        />
      )}

      {/* NumPad for reps */}
      {step === 'reps' && (
        <NumPad
          value={reps}
          onChange={setReps}
          onConfirm={() => setStep('rpe')}
          label={t('workout.reps')}
          allowDecimal={false}
        />
      )}

      {/* RPE selector */}
      {step === 'rpe' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ color: 'var(--text2)', fontSize: 13 }}>
            {t('workout.rpe')} ({t('workout.optional')})
          </div>
          <RPESelector value={rpe} onChange={setRpe} />
        </div>
      )}

      {/* Notes */}
      {step === 'rpe' && (
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={t('workout.notes')}
          rows={2}
          style={{
            background: 'var(--surface2)',
            border: 'none',
            borderRadius: 8,
            padding: '10px 12px',
            color: 'var(--text)',
            fontSize: 14,
            resize: 'none',
            outline: 'none',
          }}
        />
      )}

      {/* Save button */}
      <button
        onPointerDown={(e) => { e.preventDefault(); void handleSave() }}
        disabled={saving || !reps}
        style={{
          height: 56,
          borderRadius: 12,
          border: 'none',
          background: !reps ? 'var(--surface2)' : 'var(--accent)',
          color: !reps ? 'var(--text2)' : 'var(--black)',
          fontSize: 17,
          fontWeight: 800,
          cursor: !reps ? 'default' : 'pointer',
          transition: 'background 0.15s',
        }}
      >
        {saving ? '...' : t('workout.saveSet')}
      </button>
    </div>
  )
}
