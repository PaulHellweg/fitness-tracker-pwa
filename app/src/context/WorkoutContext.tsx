import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { nanoid } from 'nanoid'
import { db } from '@/lib/db'
import type { WorkoutSession, LoggedSet } from '@/lib/db/schema'

interface ActiveSession extends WorkoutSession {
  sets: LoggedSet[]
}

interface WorkoutContextValue {
  activeSession: ActiveSession | null
  isActive: boolean
  startWorkout: (name: string, templateId?: string) => Promise<void>
  finishWorkout: () => Promise<void>
  addSet: (set: Omit<LoggedSet, 'id' | 'sessionId' | 'completedAt'>) => Promise<void>
  removeSet: (setId: string) => Promise<void>
}

const WorkoutContext = createContext<WorkoutContextValue | null>(null)

export function WorkoutProvider({ children }: { children: ReactNode }) {
  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null)
  const persistTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Restore any session that was left open (app reload, tab switch)
  useEffect(() => {
    const restore = async () => {
        // Find a session without finishedAt
      const allSessions = await db.sessions.toArray().catch(() => [])
      const open = allSessions.find((s) => !s.finishedAt)
      if (!open) return

      const sets = await db.loggedSets.where('sessionId').equals(open.id).toArray()
      setActiveSession({ ...open, sets })
    }
    restore()
  }, [])

  // Debounced persistence to Dexie
  const persistSession = useCallback((session: ActiveSession) => {
    if (persistTimer.current) clearTimeout(persistTimer.current)
    persistTimer.current = setTimeout(async () => {
      await db.sessions.put({
        id: session.id,
        name: session.name,
        templateId: session.templateId,
        planId: session.planId,
        startedAt: session.startedAt,
        finishedAt: session.finishedAt,
        totalVolume: session.totalVolume,
        notes: session.notes,
      })
    }, 500)
  }, [])

  const startWorkout = useCallback(
    async (name: string, templateId?: string) => {
      if (activeSession) return // already active

      const session: WorkoutSession = {
        id: nanoid(),
        name,
        templateId,
        startedAt: Date.now(),
      }
      await db.sessions.add(session)
      setActiveSession({ ...session, sets: [] })
    },
    [activeSession],
  )

  const finishWorkout = useCallback(async () => {
    if (!activeSession) return

    const totalVolume = activeSession.sets.reduce(
      (acc, s) => acc + s.weight * s.reps,
      0,
    )
    const finished: ActiveSession = {
      ...activeSession,
      finishedAt: Date.now(),
      totalVolume,
    }

    await db.sessions.update(activeSession.id, {
      finishedAt: finished.finishedAt,
      totalVolume: finished.totalVolume,
    })

    // Check for new PRs
    for (const set of activeSession.sets) {
      const existing = await db.personalRecords
        .where('exerciseId')
        .equals(set.exerciseId)
        .and((r) => r.type === 'weight')
        .first()

      if (!existing || set.weight > existing.value) {
        await db.personalRecords.put({
          id: nanoid(),
          exerciseId: set.exerciseId,
          type: 'weight',
          value: set.weight,
          sessionId: activeSession.id,
          achievedAt: Date.now(),
        })
      }
    }

    setActiveSession(null)
  }, [activeSession])

  const addSet = useCallback(
    async (setData: Omit<LoggedSet, 'id' | 'sessionId' | 'completedAt'>) => {
      if (!activeSession) return

      const newSet: LoggedSet = {
        ...setData,
        id: nanoid(),
        sessionId: activeSession.id,
        completedAt: Date.now(),
      }

      await db.loggedSets.add(newSet)

      const updated: ActiveSession = {
        ...activeSession,
        sets: [...activeSession.sets, newSet],
      }
      setActiveSession(updated)
      persistSession(updated)
    },
    [activeSession, persistSession],
  )

  const removeSet = useCallback(
    async (setId: string) => {
      if (!activeSession) return
      await db.loggedSets.delete(setId)
      const updated: ActiveSession = {
        ...activeSession,
        sets: activeSession.sets.filter((s) => s.id !== setId),
      }
      setActiveSession(updated)
    },
    [activeSession],
  )

  return (
    <WorkoutContext.Provider
      value={{
        activeSession,
        isActive: activeSession !== null,
        startWorkout,
        finishWorkout,
        addSet,
        removeSet,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  )
}

export function useWorkout(): WorkoutContextValue {
  const ctx = useContext(WorkoutContext)
  if (!ctx) throw new Error('useWorkout must be used inside WorkoutProvider')
  return ctx
}

export type { ActiveSession }
