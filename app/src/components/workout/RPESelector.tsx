interface RPESelectorProps {
  value: number | undefined
  onChange: (value: number | undefined) => void
}

const RPE_COLORS: Record<number, string> = {
  1: '#4ade80',
  2: '#86efac',
  3: '#a3e635',
  4: '#d9f99d',
  5: '#fef08a',
  6: '#fed7aa',
  7: '#fdba74',
  8: '#fb923c',
  9: '#f87171',
  10: '#ef4444',
}

export function RPESelector({ value, onChange }: RPESelectorProps) {
  const handleTap = (rpe: number) => {
    if (navigator.vibrate) navigator.vibrate(10)
    onChange(value === rpe ? undefined : rpe)
  }

  return (
    <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
      {Array.from({ length: 10 }, (_, i) => i + 1).map((rpe) => {
        const selected = value === rpe
        return (
          <button
            key={rpe}
            onPointerDown={(e) => {
              e.preventDefault()
              handleTap(rpe)
            }}
            style={{
              minWidth: 48,
              height: 48,
              borderRadius: 10,
              border: selected ? `2px solid ${RPE_COLORS[rpe] ?? 'var(--accent)'}` : '2px solid var(--surface2)',
              background: selected ? `${RPE_COLORS[rpe] ?? 'var(--accent)'}22` : 'var(--surface)',
              color: selected ? (RPE_COLORS[rpe] ?? 'var(--accent)') : 'var(--text2)',
              fontSize: 16,
              fontWeight: selected ? 800 : 500,
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'all 0.1s',
            }}
          >
            {rpe}
          </button>
        )
      })}
    </div>
  )
}
