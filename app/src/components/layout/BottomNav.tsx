import { NavLink } from 'react-router-dom'
import { useI18n } from '@/context/I18nContext'
import { useWorkout } from '@/context/WorkoutContext'

interface NavItem {
  to: string
  labelKey: string
  icon: React.ReactNode
}

function HomeIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  )
}

function WorkoutIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6.5 6.5h11M6.5 17.5h11M4 12h16M2 9l2 3-2 3M22 9l-2 3 2 3" />
    </svg>
  )
}

function HistoryIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="12 8 12 12 14 14" />
      <path d="M3.05 11a9 9 0 1 1 .5 4M3 16v-5h5" />
    </svg>
  )
}

function ProgressIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
    </svg>
  )
}

function TimerIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

export function BottomNav() {
  const { t } = useI18n()
  const { isActive } = useWorkout()

  const items: NavItem[] = [
    { to: '/', labelKey: 'nav.dashboard', icon: <HomeIcon /> },
    { to: '/workout', labelKey: 'nav.workout', icon: <WorkoutIcon /> },
    { to: '/history', labelKey: 'nav.history', icon: <HistoryIcon /> },
    { to: '/progress', labelKey: 'nav.progress', icon: <ProgressIcon /> },
    { to: '/timer', labelKey: 'nav.timer', icon: <TimerIcon /> },
  ]

  return (
    <nav
      className="fixed left-0 right-0 z-50 flex"
      style={{
        bottom: 0,
        height: 56,
        background: 'var(--surface)',
        borderTop: '1px solid var(--surface2)',
        marginBottom: isActive ? 48 : 0,
      }}
    >
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className="flex flex-1 flex-col items-center justify-center gap-0.5 min-h-[48px]"
          style={({ isActive: active }) => ({
            color: active ? 'var(--accent)' : 'var(--text2)',
            textDecoration: 'none',
          })}
        >
          {item.icon}
          <span style={{ fontSize: 10, lineHeight: 1 }}>{t(item.labelKey)}</span>
        </NavLink>
      ))}
    </nav>
  )
}
