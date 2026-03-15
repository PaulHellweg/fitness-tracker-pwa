import Dexie, { type EntityTable } from 'dexie'
import type {
  Exercise,
  LoggedSet,
  WorkoutSession,
  WorkoutTemplate,
  TrainingPlan,
  BodyMetric,
  PersonalRecord,
  UserSettings,
} from './schema'

export class FitnessDB extends Dexie {
  exercises!: EntityTable<Exercise, 'id'>
  sessions!: EntityTable<WorkoutSession, 'id'>
  loggedSets!: EntityTable<LoggedSet, 'id'>
  templates!: EntityTable<WorkoutTemplate, 'id'>
  plans!: EntityTable<TrainingPlan, 'id'>
  bodyMetrics!: EntityTable<BodyMetric, 'id'>
  personalRecords!: EntityTable<PersonalRecord, 'id'>
  settings!: EntityTable<UserSettings, 'id'>

  constructor() {
    super('FitnessDB')

    this.version(1).stores({
      exercises:       '&id, muscleGroup, isFavorite, isCustom, name',
      sessions:        '&id, startedAt, finishedAt, templateId, planId',
      loggedSets:      '&id, sessionId, exerciseId, completedAt',
      templates:       '&id, isCustom, name',
      plans:           '&id, isActive, name',
      bodyMetrics:     '&id, recordedAt',
      personalRecords: '&id, exerciseId, type, achievedAt',
      settings:        '&id',
    })
  }
}

export const db = new FitnessDB()

export type { Exercise, LoggedSet, WorkoutSession, WorkoutTemplate, TrainingPlan, BodyMetric, PersonalRecord, UserSettings }
