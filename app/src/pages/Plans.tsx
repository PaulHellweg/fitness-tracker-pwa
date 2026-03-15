import { useEffect, useState } from 'react'
import { nanoid } from 'nanoid'
import { useI18n } from '@/context/I18nContext'
import { db } from '@/lib/db'
import type { TrainingPlan, WorkoutTemplate } from '@/lib/db/schema'

const WEEKDAYS = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
] as const
type Weekday = typeof WEEKDAYS[number]

export function Plans() {
  const { t } = useI18n()
  const [plans, setPlans] = useState<TrainingPlan[]>([])
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([])
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newDesc, setNewDesc] = useState('')
  const [newSchedule, setNewSchedule] = useState<Partial<Record<Weekday, string>>>({})

  const load = async () => {
    const [p, tmpl] = await Promise.all([db.plans.toArray(), db.templates.toArray()])
    setPlans(p)
    setTemplates(tmpl)
  }

  useEffect(() => { void load() }, [])

  const activatePlan = async (plan: TrainingPlan) => {
    // Deactivate all
    await db.plans.toArray().then((all) =>
      Promise.all(all.map((p) => db.plans.update(p.id, { isActive: false }))),
    )
    await db.plans.update(plan.id, { isActive: !plan.isActive })
    void load()
  }

  const createPlan = async () => {
    if (!newName.trim()) return
    const plan: TrainingPlan = {
      id: nanoid(),
      name: newName.trim(),
      description: newDesc.trim() || undefined,
      isActive: false,
      schedule: newSchedule,
      createdAt: Date.now(),
    }
    await db.plans.add(plan)
    setNewName('')
    setNewDesc('')
    setNewSchedule({})
    setShowCreate(false)
    void load()
  }

  const templateName = (id: string) => templates.find((t) => t.id === id)?.name ?? id

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{t('plans.title')}</h1>

      {/* Active plan highlight */}
      {plans.filter((p) => p.isActive).map((plan) => (
        <div
          key={plan.id}
          style={{
            background: 'var(--surface)',
            borderRadius: 16,
            padding: 16,
            border: '2px solid var(--accent)',
          }}
        >
          <div style={{ color: 'var(--accent)', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
            {t('plans.active').toUpperCase()}
          </div>
          <div style={{ fontWeight: 700, fontSize: 18 }}>{plan.name}</div>
          {plan.description && (
            <div style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>{plan.description}</div>
          )}
          <WeekGrid schedule={plan.schedule} templateName={templateName} t={t} />
          <button
            onPointerDown={(e) => { e.preventDefault(); void activatePlan(plan) }}
            style={{
              marginTop: 12,
              height: 44,
              padding: '0 20px',
              borderRadius: 10,
              border: '2px solid var(--danger)',
              background: 'transparent',
              color: 'var(--danger)',
              fontWeight: 700,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            {t('plans.deactivate')}
          </button>
        </div>
      ))}

      {/* My plans */}
      <section>
        <div style={{ color: 'var(--text2)', fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
          {t('plans.myPlans')}
        </div>
        {plans.filter((p) => !p.isActive).length === 0 && (
          <div style={{ color: 'var(--text2)', textAlign: 'center', padding: '16px 0' }}>
            {t('plans.noPlans')}
          </div>
        )}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {plans.filter((p) => !p.isActive).map((plan) => (
            <div
              key={plan.id}
              style={{
                background: 'var(--surface)',
                borderRadius: 14,
                padding: 16,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 16 }}>{plan.name}</div>
                  {plan.description && (
                    <div style={{ color: 'var(--text2)', fontSize: 13, marginTop: 2 }}>{plan.description}</div>
                  )}
                </div>
                <button
                  onPointerDown={(e) => { e.preventDefault(); void activatePlan(plan) }}
                  style={{
                    height: 40,
                    padding: '0 16px',
                    borderRadius: 10,
                    border: 'none',
                    background: 'var(--accent)',
                    color: 'var(--black)',
                    fontWeight: 700,
                    fontSize: 13,
                    cursor: 'pointer',
                  }}
                >
                  {t('plans.activate')}
                </button>
              </div>
              <WeekGrid schedule={plan.schedule} templateName={templateName} t={t} />
            </div>
          ))}
        </div>
      </section>

      {/* Templates section */}
      <section>
        <div style={{ color: 'var(--text2)', fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
          {t('plans.templates')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {templates.map((tmpl) => (
            <div
              key={tmpl.id}
              style={{
                background: 'var(--surface)',
                borderRadius: 12,
                padding: '12px 16px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                minHeight: 56,
              }}
            >
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>{tmpl.name}</div>
                {tmpl.description && (
                  <div style={{ color: 'var(--text2)', fontSize: 12 }}>{tmpl.description}</div>
                )}
              </div>
              <span style={{ color: 'var(--text2)', fontSize: 12 }}>{tmpl.exercises.length} Übungen</span>
            </div>
          ))}
        </div>
      </section>

      {/* Create new plan */}
      <button
        onPointerDown={(e) => { e.preventDefault(); setShowCreate(true) }}
        style={{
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
        + {t('plans.createNew')}
      </button>

      {/* Create modal */}
      {showCreate && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'flex-end',
          }}
          onPointerDown={() => setShowCreate(false)}
        >
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: '16px 16px 0 0',
              padding: 24,
              width: '100%',
              maxHeight: '80svh',
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div style={{ fontWeight: 700, fontSize: 18 }}>{t('plans.createNew')}</div>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t('plans.name')}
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
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder={t('plans.description')}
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

            {/* Schedule builder */}
            <div style={{ color: 'var(--text2)', fontSize: 13, fontWeight: 600 }}>Wochenplan</div>
            {WEEKDAYS.map((day) => (
              <div key={day} style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <span style={{ minWidth: 48, fontSize: 14, color: 'var(--text2)' }}>{t(`plans.${day}`)}</span>
                <select
                  value={newSchedule[day] ?? ''}
                  onChange={(e) => {
                    const val = e.target.value
                    setNewSchedule((prev) => ({ ...prev, [day]: val || undefined }))
                  }}
                  style={{
                    flex: 1,
                    height: 44,
                    padding: '0 12px',
                    borderRadius: 8,
                    border: 'none',
                    background: 'var(--surface2)',
                    color: 'var(--text)',
                    fontSize: 14,
                    outline: 'none',
                  }}
                >
                  <option value="">{t('plans.rest')}</option>
                  {templates.map((tmpl) => (
                    <option key={tmpl.id} value={tmpl.id}>{tmpl.name}</option>
                  ))}
                </select>
              </div>
            ))}

            <button
              onPointerDown={(e) => { e.preventDefault(); void createPlan() }}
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
              {t('plans.save')}
            </button>
            <button
              onPointerDown={(e) => { e.preventDefault(); setShowCreate(false) }}
              style={{
                height: 48,
                borderRadius: 12,
                border: '2px solid var(--surface2)',
                background: 'transparent',
                color: 'var(--text2)',
                fontSize: 15,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {t('plans.cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function WeekGrid({
  schedule,
  templateName,
  t,
}: {
  schedule: Partial<Record<Weekday, string>>
  templateName: (id: string) => string
  t: (k: string) => string
}) {
  const WEEKDAYS: Weekday[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  return (
    <div style={{ display: 'flex', gap: 4, marginTop: 10, overflowX: 'auto' }}>
      {WEEKDAYS.map((day) => {
        const tmplId = schedule[day]
        return (
          <div
            key={day}
            style={{
              flex: 1,
              minWidth: 40,
              textAlign: 'center',
              padding: '6px 4px',
              borderRadius: 8,
              background: tmplId ? 'rgba(57,255,20,0.15)' : 'var(--surface2)',
              border: tmplId ? '1px solid var(--accent)' : 'none',
            }}
          >
            <div style={{ fontSize: 10, color: 'var(--text2)', fontWeight: 600 }}>{t(`plans.${day}`)}</div>
            {tmplId && (
              <div style={{ fontSize: 9, color: 'var(--accent)', marginTop: 2, lineHeight: 1.2 }}>
                {templateName(tmplId).slice(0, 6)}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
