import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { I18nProvider } from '@/context/I18nContext'
import { WorkoutProvider } from '@/context/WorkoutContext'
import { AppShell } from '@/components/layout/AppShell'
import { Dashboard } from '@/pages/Dashboard'
import { Workout } from '@/pages/Workout'
import { Exercises } from '@/pages/Exercises'
import { History } from '@/pages/History'
import { Plans } from '@/pages/Plans'
import { Progress } from '@/pages/Progress'
import { Timer } from '@/pages/Timer'
import { Settings } from '@/pages/Settings'

export default function App() {
  return (
    <BrowserRouter>
      <I18nProvider>
        <WorkoutProvider>
          <Routes>
            <Route element={<AppShell />}>
              <Route index element={<Dashboard />} />
              <Route path="/workout" element={<Workout />} />
              <Route path="/exercises" element={<Exercises />} />
              <Route path="/history" element={<History />} />
              <Route path="/plans" element={<Plans />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/timer" element={<Timer />} />
              <Route path="/settings" element={<Settings />} />
            </Route>
          </Routes>
        </WorkoutProvider>
      </I18nProvider>
    </BrowserRouter>
  )
}
