import { useEffect, useState } from 'react'
import { useI18n } from '@/context/I18nContext'
import { db } from '@/lib/db'
import type { Exercise, MuscleGroup } from '@/lib/db/schema'
import { nanoid } from 'nanoid'

const MUSCLE_GROUPS: MuscleGroup[] = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Cardio']

export function Exercises() {
  const { t } = useI18n()
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [search, setSearch] = useState('')
  const [filterGroup, setFilterGroup] = useState<MuscleGroup | 'all'>('all')
  const [showAddForm, setShowAddForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newGroup, setNewGroup] = useState<MuscleGroup>('Chest')

  const load = () => {
    db.exercises.toArray().then(setExercises).catch(() => {})
  }

  useEffect(() => { load() }, [])

  const toggleFavorite = async (ex: Exercise) => {
    if (navigator.vibrate) navigator.vibrate(10)
    await db.exercises.update(ex.id, { isFavorite: !ex.isFavorite })
    load()
  }

  const handleAddCustom = async () => {
    if (!newName.trim()) return
    const newEx: Exercise = {
      id: nanoid(),
      name: newName.trim(),
      muscleGroup: newGroup,
      isCustom: true,
      isFavorite: false,
      createdAt: Date.now(),
    }
    await db.exercises.add(newEx)
    setNewName('')
    setShowAddForm(false)
    load()
  }

  const filtered = exercises.filter((e) => {
    const matchName = e.name.toLowerCase().includes(search.toLowerCase())
    const matchGroup = filterGroup === 'all' || e.muscleGroup === filterGroup
    return matchName && matchGroup
  })

  const favorites = filtered.filter((e) => e.isFavorite)
  const byGroup = MUSCLE_GROUPS.reduce<Record<MuscleGroup, Exercise[]>>((acc, g) => {
    acc[g] = filtered.filter((e) => e.muscleGroup === g && !e.isFavorite)
    return acc
  }, {} as Record<MuscleGroup, Exercise[]>)

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{t('exercises.title')}</h1>

      {/* Search */}
      <input
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={t('exercises.search')}
        style={{
          height: 48,
          padding: '0 16px',
          borderRadius: 12,
          border: 'none',
          background: 'var(--surface)',
          color: 'var(--text)',
          fontSize: 16,
          outline: 'none',
        }}
      />

      {/* Muscle group filter */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }}>
        <button
          onPointerDown={(e) => { e.preventDefault(); setFilterGroup('all') }}
          style={{
            height: 36,
            padding: '0 14px',
            borderRadius: 20,
            border: 'none',
            background: filterGroup === 'all' ? 'var(--accent)' : 'var(--surface)',
            color: filterGroup === 'all' ? 'var(--black)' : 'var(--text2)',
            fontWeight: 600,
            fontSize: 13,
            cursor: 'pointer',
            flexShrink: 0,
          }}
        >
          {t('exercises.all_groups')}
        </button>
        {MUSCLE_GROUPS.map((g) => (
          <button
            key={g}
            onPointerDown={(e) => { e.preventDefault(); setFilterGroup(g) }}
            style={{
              height: 36,
              padding: '0 14px',
              borderRadius: 20,
              border: 'none',
              background: filterGroup === g ? 'var(--accent)' : 'var(--surface)',
              color: filterGroup === g ? 'var(--black)' : 'var(--text2)',
              fontWeight: 600,
              fontSize: 13,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            {g}
          </button>
        ))}
      </div>

      {/* Favorites */}
      {favorites.length > 0 && (
        <section>
          <div style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 10, fontWeight: 600 }}>
            ★ {t('exercises.favorites')}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {favorites.map((ex) => (
              <ExerciseRow key={ex.id} exercise={ex} onToggleFavorite={toggleFavorite} />
            ))}
          </div>
        </section>
      )}

      {/* By muscle group */}
      {MUSCLE_GROUPS.map((g) => {
        const list = byGroup[g]
        if (!list || list.length === 0) return null
        return (
          <section key={g}>
            <div style={{ color: 'var(--text2)', fontSize: 13, marginBottom: 10, fontWeight: 600 }}>
              {g}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {list.map((ex) => (
                <ExerciseRow key={ex.id} exercise={ex} onToggleFavorite={toggleFavorite} />
              ))}
            </div>
          </section>
        )
      })}

      {filtered.length === 0 && (
        <div style={{ textAlign: 'center', color: 'var(--text2)', padding: '32px 0' }}>
          {t('exercises.noResults')}
        </div>
      )}

      {/* Add custom */}
      <button
        onPointerDown={(e) => { e.preventDefault(); setShowAddForm(true) }}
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
        + {t('exercises.addCustom')}
      </button>

      {/* Add custom modal */}
      {showAddForm && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'flex-end',
          }}
          onPointerDown={() => setShowAddForm(false)}
        >
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: '16px 16px 0 0',
              padding: 24,
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
            onPointerDown={(e) => e.stopPropagation()}
          >
            <div style={{ fontWeight: 700, fontSize: 18 }}>{t('exercises.addCustom')}</div>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={t('exercises.name')}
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
            <select
              value={newGroup}
              onChange={(e) => setNewGroup(e.target.value as MuscleGroup)}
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
            >
              {MUSCLE_GROUPS.map((g) => (
                <option key={g} value={g}>{g}</option>
              ))}
            </select>
            <button
              onPointerDown={(e) => { e.preventDefault(); void handleAddCustom() }}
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
              {t('exercises.create')}
            </button>
            <button
              onPointerDown={(e) => { e.preventDefault(); setShowAddForm(false) }}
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
              {t('exercises.cancel')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ExerciseRow({
  exercise,
  onToggleFavorite,
}: {
  exercise: Exercise
  onToggleFavorite: (ex: Exercise) => void
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        padding: '10px 16px',
        background: 'var(--surface)',
        borderRadius: 10,
        gap: 12,
        minHeight: 56,
      }}
    >
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 600, fontSize: 15 }}>{exercise.name}</div>
        {exercise.isCustom && (
          <div style={{ color: 'var(--accent)', fontSize: 11 }}>Custom</div>
        )}
      </div>
      <button
        onPointerDown={(e) => { e.preventDefault(); onToggleFavorite(exercise) }}
        style={{
          minWidth: 48,
          height: 48,
          borderRadius: 10,
          border: 'none',
          background: 'transparent',
          color: exercise.isFavorite ? 'var(--accent)' : 'var(--text2)',
          fontSize: 22,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {exercise.isFavorite ? '★' : '☆'}
      </button>
    </div>
  )
}
