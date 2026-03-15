export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Arms'
  | 'Core'
  | 'Cardio'

export type PRType = 'weight' | 'reps' | 'volume' | 'duration'

export type Weekday =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

export interface Exercise {
  id: string
  name: string
  muscleGroup: MuscleGroup
  secondaryMuscles?: MuscleGroup[]
  description?: string
  isCustom: boolean
  isFavorite: boolean
  createdAt: number
}

export interface LoggedSet {
  id: string
  sessionId: string
  exerciseId: string
  setNumber: number
  weight: number       // kg
  reps: number
  rpe?: number         // 1–10
  notes?: string
  isWarmup: boolean
  completedAt: number
}

export interface WorkoutSession {
  id: string
  templateId?: string
  planId?: string
  name: string
  startedAt: number
  finishedAt?: number
  totalVolume?: number  // kg * reps
  notes?: string
}

export interface TemplateExercise {
  exerciseId: string
  order: number
  targetSets: number
  targetReps: string   // e.g. "8-12"
  targetWeight?: number
  restDuration: number // seconds
}

export interface WorkoutTemplate {
  id: string
  name: string
  description?: string
  exercises: TemplateExercise[]
  isCustom: boolean
  createdAt: number
}

export interface TrainingPlan {
  id: string
  name: string
  description?: string
  isActive: boolean
  schedule: Partial<Record<Weekday, string>> // weekday -> templateId
  createdAt: number
}

export interface BodyMetric {
  id: string
  weight?: number      // kg
  bodyFat?: number     // %
  notes?: string
  recordedAt: number
}

export interface PersonalRecord {
  id: string
  exerciseId: string
  type: PRType
  value: number
  sessionId: string
  achievedAt: number
}

export interface UserSettings {
  id: 'settings'
  language: 'de' | 'en'
  defaultRestDuration: number  // seconds
  autoStartTimer: boolean
  hapticFeedback: boolean
  weightUnit: 'kg' | 'lbs'
  theme: 'dark'
}
