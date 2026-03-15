import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { ActiveWorkoutBar } from './ActiveWorkoutBar'
import { useWorkout } from '@/context/WorkoutContext'

export function AppShell() {
  const { isActive } = useWorkout()

  return (
    <div
      style={{
        minHeight: '100svh',
        paddingBottom: isActive ? 56 + 48 : 56,
        background: 'var(--black)',
        color: 'var(--text)',
      }}
    >
      <main>
        <Outlet />
      </main>
      <ActiveWorkoutBar />
      <BottomNav />
    </div>
  )
}
