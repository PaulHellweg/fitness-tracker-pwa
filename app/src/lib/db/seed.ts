import { nanoid } from 'nanoid'
import { db } from './index'
import type { Exercise, WorkoutTemplate, UserSettings } from './schema'

// ── Exercises ────────────────────────────────────────────────────────────────

const EXERCISES: Omit<Exercise, 'id' | 'createdAt' | 'isCustom' | 'isFavorite'>[] = [
  // Chest
  { name: 'Bankdrücken', muscleGroup: 'Chest', secondaryMuscles: ['Shoulders', 'Arms'] },
  { name: 'Schrägbankdrücken (aufwärts)', muscleGroup: 'Chest', secondaryMuscles: ['Shoulders'] },
  { name: 'Schrägbankdrücken (abwärts)', muscleGroup: 'Chest' },
  { name: 'Kurzhantel-Fliegende', muscleGroup: 'Chest' },
  { name: 'Kabelzug-Fliegende', muscleGroup: 'Chest' },
  { name: 'Dips (Brust)', muscleGroup: 'Chest', secondaryMuscles: ['Arms'] },
  { name: 'Liegestütze', muscleGroup: 'Chest', secondaryMuscles: ['Arms', 'Shoulders'] },
  { name: 'Pec Deck', muscleGroup: 'Chest' },

  // Back
  { name: 'Klimmzüge', muscleGroup: 'Back', secondaryMuscles: ['Arms'] },
  { name: 'Latzug', muscleGroup: 'Back', secondaryMuscles: ['Arms'] },
  { name: 'Langhantelrudern', muscleGroup: 'Back', secondaryMuscles: ['Arms'] },
  { name: 'Kurzhantelrudern einarmig', muscleGroup: 'Back' },
  { name: 'Kabelrudern', muscleGroup: 'Back', secondaryMuscles: ['Arms'] },
  { name: 'T-Bar-Rudern', muscleGroup: 'Back' },
  { name: 'Kreuzheben', muscleGroup: 'Back', secondaryMuscles: ['Legs'] },
  { name: 'Hyperextensions', muscleGroup: 'Back' },

  // Legs
  { name: 'Kniebeugen', muscleGroup: 'Legs', secondaryMuscles: ['Core'] },
  { name: 'Beinpresse', muscleGroup: 'Legs' },
  { name: 'Rumänisches Kreuzheben', muscleGroup: 'Legs', secondaryMuscles: ['Back'] },
  { name: 'Ausfallschritte', muscleGroup: 'Legs' },
  { name: 'Beinstrecker', muscleGroup: 'Legs' },
  { name: 'Beinbeuger liegend', muscleGroup: 'Legs' },
  { name: 'Wadenheben stehend', muscleGroup: 'Legs' },
  { name: 'Wadenheben sitzend', muscleGroup: 'Legs' },
  { name: 'Sumo-Kniebeugen', muscleGroup: 'Legs' },
  { name: 'Goblet Squat', muscleGroup: 'Legs', secondaryMuscles: ['Core'] },
  { name: 'Bulgarische Split Squats', muscleGroup: 'Legs' },

  // Shoulders
  { name: 'Schulterdrücken mit Langhantel', muscleGroup: 'Shoulders', secondaryMuscles: ['Arms'] },
  { name: 'Schulterdrücken mit Kurzhantel', muscleGroup: 'Shoulders' },
  { name: 'Seitheben', muscleGroup: 'Shoulders' },
  { name: 'Frontheben', muscleGroup: 'Shoulders' },
  { name: 'Hintere Schulter Kabelzug', muscleGroup: 'Shoulders' },
  { name: 'Facepull', muscleGroup: 'Shoulders', secondaryMuscles: ['Back'] },
  { name: 'Arnold Press', muscleGroup: 'Shoulders' },

  // Arms
  { name: 'Langhantel-Curl', muscleGroup: 'Arms' },
  { name: 'Kurzhantel-Curl', muscleGroup: 'Arms' },
  { name: 'Hammer Curl', muscleGroup: 'Arms' },
  { name: 'Trizepsdrücken am Kabel', muscleGroup: 'Arms' },
  { name: 'Skull Crushers', muscleGroup: 'Arms' },
  { name: 'Dips (Trizeps)', muscleGroup: 'Arms' },
  { name: 'Konzentrations-Curl', muscleGroup: 'Arms' },
  { name: 'Trizeps-Kickbacks', muscleGroup: 'Arms' },

  // Core
  { name: 'Crunches', muscleGroup: 'Core' },
  { name: 'Plank', muscleGroup: 'Core' },
  { name: 'Russian Twists', muscleGroup: 'Core' },
  { name: 'Beinheben', muscleGroup: 'Core' },
  { name: 'Ab-Rollout', muscleGroup: 'Core' },
  { name: 'Seilzug-Crunches', muscleGroup: 'Core' },

  // Cardio
  { name: 'Laufen', muscleGroup: 'Cardio' },
  { name: 'Fahrrad', muscleGroup: 'Cardio' },
  { name: 'Rudern (Ergometer)', muscleGroup: 'Cardio' },
  { name: 'Springseil', muscleGroup: 'Cardio' },
  { name: 'Burpees', muscleGroup: 'Cardio', secondaryMuscles: ['Core', 'Legs'] },
]

export async function seedExercises(): Promise<void> {
  const count = await db.exercises.count()
  if (count > 0) return

  const now = Date.now()
  const exercises: Exercise[] = EXERCISES.map((e) => ({
    ...e,
    id: nanoid(),
    isCustom: false,
    isFavorite: false,
    createdAt: now,
  }))

  await db.exercises.bulkAdd(exercises)
}

// ── Templates ─────────────────────────────────────────────────────────────────

export async function seedTemplates(): Promise<void> {
  const count = await db.templates.count()
  if (count > 0) return

  // We need exercise IDs — look them up by name
  const allExercises = await db.exercises.toArray()
  const byName = Object.fromEntries(allExercises.map((e) => [e.name, e.id]))

  const now = Date.now()

  const templates: WorkoutTemplate[] = [
    {
      id: nanoid(),
      name: 'Push / Pull / Legs',
      description: 'Klassisches PPL-Split-Programm',
      isCustom: false,
      createdAt: now,
      exercises: [
        { exerciseId: byName['Bankdrücken'] ?? '', order: 0, targetSets: 4, targetReps: '6-10', restDuration: 120 },
        { exerciseId: byName['Schrägbankdrücken (aufwärts)'] ?? '', order: 1, targetSets: 3, targetReps: '8-12', restDuration: 90 },
        { exerciseId: byName['Schulterdrücken mit Kurzhantel'] ?? '', order: 2, targetSets: 3, targetReps: '10-12', restDuration: 90 },
        { exerciseId: byName['Seitheben'] ?? '', order: 3, targetSets: 3, targetReps: '12-15', restDuration: 60 },
        { exerciseId: byName['Trizepsdrücken am Kabel'] ?? '', order: 4, targetSets: 3, targetReps: '12-15', restDuration: 60 },
      ],
    },
    {
      id: nanoid(),
      name: 'Upper / Lower',
      description: '4-Tage Upper/Lower Split',
      isCustom: false,
      createdAt: now,
      exercises: [
        { exerciseId: byName['Bankdrücken'] ?? '', order: 0, targetSets: 4, targetReps: '6-10', restDuration: 120 },
        { exerciseId: byName['Langhantelrudern'] ?? '', order: 1, targetSets: 4, targetReps: '6-10', restDuration: 120 },
        { exerciseId: byName['Schulterdrücken mit Langhantel'] ?? '', order: 2, targetSets: 3, targetReps: '8-12', restDuration: 90 },
        { exerciseId: byName['Langhantel-Curl'] ?? '', order: 3, targetSets: 3, targetReps: '10-12', restDuration: 60 },
        { exerciseId: byName['Skull Crushers'] ?? '', order: 4, targetSets: 3, targetReps: '10-12', restDuration: 60 },
      ],
    },
    {
      id: nanoid(),
      name: 'Ganzkörper',
      description: '3-Tage Ganzkörper-Training',
      isCustom: false,
      createdAt: now,
      exercises: [
        { exerciseId: byName['Kniebeugen'] ?? '', order: 0, targetSets: 4, targetReps: '6-10', restDuration: 120 },
        { exerciseId: byName['Bankdrücken'] ?? '', order: 1, targetSets: 3, targetReps: '8-12', restDuration: 90 },
        { exerciseId: byName['Klimmzüge'] ?? '', order: 2, targetSets: 3, targetReps: '6-10', restDuration: 90 },
        { exerciseId: byName['Schulterdrücken mit Kurzhantel'] ?? '', order: 3, targetSets: 3, targetReps: '10-12', restDuration: 90 },
        { exerciseId: byName['Rumänisches Kreuzheben'] ?? '', order: 4, targetSets: 3, targetReps: '10-12', restDuration: 90 },
        { exerciseId: byName['Plank'] ?? '', order: 5, targetSets: 3, targetReps: '30-60s', restDuration: 60 },
      ],
    },
  ]

  await db.templates.bulkAdd(templates)
}

// ── Settings ──────────────────────────────────────────────────────────────────

export async function seedSettings(): Promise<void> {
  const existing = await db.settings.get('settings')
  if (existing) return

  const defaults: UserSettings = {
    id: 'settings',
    language: 'de',
    defaultRestDuration: 90,
    autoStartTimer: true,
    hapticFeedback: true,
    weightUnit: 'kg',
    theme: 'dark',
  }

  await db.settings.add(defaults)
}

// ── Init ──────────────────────────────────────────────────────────────────────

export async function initDatabase(): Promise<void> {
  await seedExercises()
  await seedTemplates()
  await seedSettings()
}
