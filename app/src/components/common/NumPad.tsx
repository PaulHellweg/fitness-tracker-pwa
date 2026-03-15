import { useCallback } from 'react'

interface NumPadProps {
  value: string
  onChange: (value: string) => void
  onConfirm: () => void
  label?: string
  maxLength?: number
  allowDecimal?: boolean
}

const PAD_KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '.', '0', '⌫']

export function NumPad({ value, onChange, onConfirm, label, maxLength = 6, allowDecimal = true }: NumPadProps) {
  const handleKey = useCallback(
    (key: string) => {
      if (key === '⌫') {
        onChange(value.slice(0, -1))
        return
      }
      if (key === '.' && !allowDecimal) return
      if (key === '.' && value.includes('.')) return
      if (key === '0' && value === '0') return
      if (value.length >= maxLength) return
      // Leading zero guard — if current value is "0" and new key is digit, replace
      if (value === '0' && key !== '.') {
        onChange(key)
        return
      }
      onChange(value + key)
    },
    [value, onChange, allowDecimal, maxLength],
  )

  // Haptic feedback helper
  const vibrate = () => {
    if (navigator.vibrate) navigator.vibrate(10)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Display */}
      <div
        style={{
          background: 'var(--surface)',
          borderRadius: 12,
          padding: '12px 16px',
          textAlign: 'right',
        }}
      >
        {label && (
          <div style={{ color: 'var(--text2)', fontSize: 12, marginBottom: 4, textAlign: 'left' }}>
            {label}
          </div>
        )}
        <span
          style={{
            fontSize: 36,
            fontWeight: 700,
            color: value ? 'var(--text)' : 'var(--text2)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {value || '0'}
        </span>
      </div>

      {/* Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
        }}
      >
        {PAD_KEYS.map((key) => (
          <button
            key={key}
            onPointerDown={(e) => {
              e.preventDefault()
              vibrate()
              handleKey(key)
            }}
            style={{
              height: 56,
              borderRadius: 10,
              border: 'none',
              background: key === '⌫' ? 'var(--surface2)' : 'var(--surface)',
              color: 'var(--text)',
              fontSize: 22,
              fontWeight: 600,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              userSelect: 'none',
              WebkitUserSelect: 'none',
              transition: 'background 0.08s',
            }}
          >
            {key}
          </button>
        ))}
      </div>

      {/* Confirm */}
      <button
        onPointerDown={(e) => {
          e.preventDefault()
          vibrate()
          onConfirm()
        }}
        style={{
          height: 56,
          borderRadius: 12,
          border: 'none',
          background: 'var(--accent)',
          color: 'var(--black)',
          fontSize: 18,
          fontWeight: 800,
          cursor: 'pointer',
          letterSpacing: 0.5,
        }}
      >
        ✓
      </button>
    </div>
  )
}
