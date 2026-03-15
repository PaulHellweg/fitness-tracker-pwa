import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/context/I18nContext'

interface RestTimerProps {
  initialSeconds?: number
  autoStart?: boolean
  onComplete?: () => void
}

const PRESETS = [30, 60, 90, 120]
const RADIUS = 54
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

// Audio beep via Web Audio API
function playBeep() {
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.type = 'sine'
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.5, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.5)
  } catch {
    // AudioContext not available
  }
}

export function RestTimer({ initialSeconds = 90, autoStart = false, onComplete }: RestTimerProps) {
  const { t } = useI18n()
  const [duration, setDuration] = useState(initialSeconds)
  const [remaining, setRemaining] = useState(0)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const workerRef = useRef<Worker | null>(null)

  useEffect(() => {
    workerRef.current = new Worker(new URL('@/workers/timer.worker.ts', import.meta.url), {
      type: 'module',
    })

    workerRef.current.onmessage = (e: MessageEvent<{ type: string; remaining?: number }>) => {
      if (e.data.type === 'tick') {
        setRemaining(e.data.remaining ?? 0)
      } else if (e.data.type === 'done') {
        setRunning(false)
        setDone(true)
        playBeep()
        if (navigator.vibrate) navigator.vibrate([200, 100, 200])
        onComplete?.()
      }
    }

    return () => {
      workerRef.current?.terminate()
    }
  }, [onComplete])

  useEffect(() => {
    if (autoStart) {
      startTimer(initialSeconds)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStart])

  const startTimer = (secs: number) => {
    setDuration(secs)
    setDone(false)
    setRunning(true)
    workerRef.current?.postMessage({ type: 'start', duration: secs })
  }

  const stopTimer = () => {
    setRunning(false)
    workerRef.current?.postMessage({ type: 'stop' })
  }

  const resetTimer = () => {
    stopTimer()
    setRemaining(0)
    setDone(false)
  }

  const progress = running ? remaining / duration : 0
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress)

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20,
        padding: 16,
        background: 'var(--surface)',
        borderRadius: 16,
      }}
    >
      {/* Circle progress */}
      <div style={{ position: 'relative', width: 128, height: 128 }}>
        <svg width="128" height="128" style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx="64"
            cy="64"
            r={RADIUS}
            fill="none"
            stroke="var(--surface2)"
            strokeWidth="8"
          />
          <circle
            cx="64"
            cy="64"
            r={RADIUS}
            fill="none"
            stroke={done ? 'var(--accent)' : 'var(--accent)'}
            strokeWidth="8"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.9s linear', opacity: running ? 1 : 0.4 }}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
          }}
        >
          {done ? (
            <span style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent)' }}>
              {t('timer.done')}
            </span>
          ) : (
            <>
              <span
                style={{
                  fontSize: 32,
                  fontWeight: 800,
                  fontVariantNumeric: 'tabular-nums',
                  color: 'var(--text)',
                }}
              >
                {running ? remaining : duration}
              </span>
              <span style={{ fontSize: 11, color: 'var(--text2)' }}>{t('common.sec')}</span>
            </>
          )}
        </div>
      </div>

      {/* Presets */}
      <div style={{ display: 'flex', gap: 8 }}>
        {PRESETS.map((p) => (
          <button
            key={p}
            onPointerDown={(e) => {
              e.preventDefault()
              startTimer(p)
            }}
            style={{
              minWidth: 56,
              height: 48,
              borderRadius: 10,
              border: duration === p && running ? '2px solid var(--accent)' : '2px solid var(--surface2)',
              background: 'var(--surface2)',
              color: 'var(--text)',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {p}s
          </button>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 8, width: '100%' }}>
        {running ? (
          <button
            onPointerDown={(e) => { e.preventDefault(); stopTimer() }}
            style={{
              flex: 1,
              height: 48,
              borderRadius: 10,
              border: 'none',
              background: 'var(--danger)',
              color: '#fff',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {t('timer.stop')}
          </button>
        ) : (
          <button
            onPointerDown={(e) => { e.preventDefault(); startTimer(duration) }}
            style={{
              flex: 1,
              height: 48,
              borderRadius: 10,
              border: 'none',
              background: 'var(--accent)',
              color: 'var(--black)',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {t('timer.start')}
          </button>
        )}
        <button
          onPointerDown={(e) => { e.preventDefault(); resetTimer() }}
          style={{
            width: 48,
            height: 48,
            borderRadius: 10,
            border: '2px solid var(--surface2)',
            background: 'transparent',
            color: 'var(--text2)',
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ↺
        </button>
      </div>
    </div>
  )
}
