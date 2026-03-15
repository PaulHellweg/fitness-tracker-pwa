import { useEffect, useRef, useState } from 'react'
import { useI18n } from '@/context/I18nContext'

type TimerTab = 'rest' | 'hiit' | 'stopwatch'

// ── Rest timer ────────────────────────────────────────────────────────────────

const REST_PRESETS = [30, 60, 90, 120, 180]
const RADIUS = 60
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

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
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6)
    osc.start(ctx.currentTime)
    osc.stop(ctx.currentTime + 0.6)
  } catch {/* noop */}
}

function RestTab() {
  const { t } = useI18n()
  const [duration, setDuration] = useState(90)
  const [remaining, setRemaining] = useState(0)
  const [running, setRunning] = useState(false)
  const [done, setDone] = useState(false)
  const [custom, setCustom] = useState('')
  const workerRef = useRef<Worker | null>(null)

  useEffect(() => {
    workerRef.current = new Worker(new URL('@/workers/timer.worker.ts', import.meta.url), { type: 'module' })
    workerRef.current.onmessage = (e: MessageEvent<{ type: string; remaining?: number }>) => {
      if (e.data.type === 'tick') setRemaining(e.data.remaining ?? 0)
      else if (e.data.type === 'done') {
        setRunning(false)
        setDone(true)
        playBeep()
        if (navigator.vibrate) navigator.vibrate([300, 150, 300])
      }
    }
    return () => workerRef.current?.terminate()
  }, [])

  const startTimer = (secs: number) => {
    setDuration(secs)
    setDone(false)
    setRunning(true)
    workerRef.current?.postMessage({ type: 'start', duration: secs })
  }

  const stop = () => {
    setRunning(false)
    workerRef.current?.postMessage({ type: 'stop' })
  }

  const reset = () => {
    stop()
    setRemaining(0)
    setDone(false)
  }

  const progress = running ? remaining / duration : 0
  const offset = CIRCUMFERENCE * (1 - progress)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24, padding: '16px 0' }}>
      {/* Circle */}
      <div style={{ position: 'relative', width: 160, height: 160 }}>
        <svg width="160" height="160" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="80" cy="80" r={RADIUS} fill="none" stroke="var(--surface2)" strokeWidth="10" />
          <circle
            cx="80" cy="80" r={RADIUS} fill="none"
            stroke="var(--accent)" strokeWidth="10"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.9s linear', opacity: running ? 1 : 0.5 }}
          />
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          {done ? (
            <span style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent)' }}>{t('timer.done')}</span>
          ) : (
            <>
              <span style={{ fontSize: 44, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>
                {running ? remaining : duration}
              </span>
              <span style={{ fontSize: 12, color: 'var(--text2)' }}>{t('common.sec')}</span>
            </>
          )}
        </div>
      </div>

      {/* Presets */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
        {REST_PRESETS.map((p) => (
          <button
            key={p}
            onPointerDown={(e) => { e.preventDefault(); startTimer(p) }}
            style={{
              minWidth: 64,
              height: 48,
              borderRadius: 10,
              border: duration === p && running ? '2px solid var(--accent)' : '2px solid var(--surface2)',
              background: 'var(--surface)',
              color: 'var(--text)',
              fontSize: 15,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            {p}s
          </button>
        ))}
      </div>

      {/* Custom input */}
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', width: '100%' }}>
        <input
          type="number"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder={t('timer.custom')}
          min="1"
          style={{
            flex: 1,
            height: 48,
            padding: '0 16px',
            borderRadius: 10,
            border: 'none',
            background: 'var(--surface)',
            color: 'var(--text)',
            fontSize: 15,
            outline: 'none',
          }}
        />
        <button
          onPointerDown={(e) => {
            e.preventDefault()
            const secs = parseInt(custom, 10)
            if (secs > 0) startTimer(secs)
          }}
          style={{
            height: 48,
            padding: '0 20px',
            borderRadius: 10,
            border: 'none',
            background: 'var(--surface)',
            color: 'var(--accent)',
            fontWeight: 700,
            fontSize: 15,
            cursor: 'pointer',
          }}
        >
          Go
        </button>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: 12, width: '100%' }}>
        {running ? (
          <button
            onPointerDown={(e) => { e.preventDefault(); stop() }}
            style={{ flex: 1, height: 56, borderRadius: 12, border: 'none', background: 'var(--danger)', color: '#fff', fontSize: 17, fontWeight: 800, cursor: 'pointer' }}
          >{t('timer.stop')}</button>
        ) : (
          <button
            onPointerDown={(e) => { e.preventDefault(); startTimer(duration) }}
            style={{ flex: 1, height: 56, borderRadius: 12, border: 'none', background: 'var(--accent)', color: 'var(--black)', fontSize: 17, fontWeight: 800, cursor: 'pointer' }}
          >{t('timer.start')}</button>
        )}
        <button
          onPointerDown={(e) => { e.preventDefault(); reset() }}
          style={{ width: 56, height: 56, borderRadius: 12, border: '2px solid var(--surface2)', background: 'transparent', color: 'var(--text2)', fontSize: 20, cursor: 'pointer' }}
        >↺</button>
      </div>
    </div>
  )
}

// ── HIIT timer ────────────────────────────────────────────────────────────────

function HIITTab() {
  const { t } = useI18n()
  const [workSecs, setWorkSecs] = useState(40)
  const [restSecs, setRestSecs] = useState(20)
  const [rounds, setRounds] = useState(8)
  const [currentRound, setCurrentRound] = useState(0)
  const [phase, setPhase] = useState<'work' | 'rest' | 'idle'>('idle')
  const [remaining, setRemaining] = useState(0)
  const workerRef = useRef<Worker | null>(null)

  useEffect(() => {
    workerRef.current = new Worker(new URL('@/workers/timer.worker.ts', import.meta.url), { type: 'module' })
    workerRef.current.onmessage = (e: MessageEvent<{ type: string; remaining?: number }>) => {
      if (e.data.type === 'tick') setRemaining(e.data.remaining ?? 0)
      else if (e.data.type === 'done') nextPhase()
    }
    return () => workerRef.current?.terminate()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const nextPhase = () => {
    setPhase((prev) => {
      if (prev === 'work') {
        // Start rest
        setRemaining(restSecs)
        workerRef.current?.postMessage({ type: 'start', duration: restSecs })
        playBeep()
        return 'rest'
      } else {
        // Next round
        setCurrentRound((r) => {
          const next = r + 1
          if (next >= rounds) {
            if (navigator.vibrate) navigator.vibrate([500, 200, 500, 200, 500])
            return rounds
          }
          setRemaining(workSecs)
          workerRef.current?.postMessage({ type: 'start', duration: workSecs })
          return next
        })
        return 'work'
      }
    })
  }

  const start = () => {
    setCurrentRound(1)
    setPhase('work')
    setRemaining(workSecs)
    workerRef.current?.postMessage({ type: 'start', duration: workSecs })
  }

  const stop = () => {
    setPhase('idle')
    setCurrentRound(0)
    workerRef.current?.postMessage({ type: 'stop' })
  }

  const done = currentRound >= rounds && phase === 'idle'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, padding: '16px 0' }}>
      {/* Config */}
      <div style={{ display: 'flex', gap: 12 }}>
        {[
          { label: t('timer.work'), value: workSecs, setValue: setWorkSecs },
          { label: t('workout.restTimer'), value: restSecs, setValue: setRestSecs },
          { label: t('timer.rounds'), value: rounds, setValue: setRounds },
        ].map(({ label, value, setValue }) => (
          <div key={label} style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <label style={{ color: 'var(--text2)', fontSize: 12, fontWeight: 600 }}>{label}</label>
            <input
              type="number"
              value={value}
              min="1"
              onChange={(e) => setValue(parseInt(e.target.value, 10) || 1)}
              disabled={phase !== 'idle'}
              style={{
                height: 48,
                borderRadius: 10,
                border: 'none',
                background: 'var(--surface)',
                color: 'var(--text)',
                fontSize: 18,
                fontWeight: 700,
                textAlign: 'center',
                outline: 'none',
              }}
            />
          </div>
        ))}
      </div>

      {/* Display */}
      {phase !== 'idle' && (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 14, color: phase === 'work' ? 'var(--accent)' : 'var(--danger)', fontWeight: 700, marginBottom: 8 }}>
            {phase === 'work' ? t('timer.work').toUpperCase() : t('workout.restTimer').toUpperCase()}
          </div>
          <div style={{ fontSize: 64, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{remaining}</div>
          <div style={{ color: 'var(--text2)', marginTop: 8 }}>
            {t('timer.rounds')} {currentRound} / {rounds}
          </div>
        </div>
      )}

      {done && (
        <div style={{ textAlign: 'center', fontSize: 28, fontWeight: 800, color: 'var(--accent)' }}>
          {t('timer.done')}
        </div>
      )}

      {/* Controls */}
      {phase === 'idle' ? (
        <button
          onPointerDown={(e) => { e.preventDefault(); start() }}
          style={{ height: 56, borderRadius: 12, border: 'none', background: 'var(--accent)', color: 'var(--black)', fontSize: 18, fontWeight: 800, cursor: 'pointer' }}
        >{t('timer.start')}</button>
      ) : (
        <button
          onPointerDown={(e) => { e.preventDefault(); stop() }}
          style={{ height: 56, borderRadius: 12, border: 'none', background: 'var(--danger)', color: '#fff', fontSize: 18, fontWeight: 800, cursor: 'pointer' }}
        >{t('timer.stop')}</button>
      )}
    </div>
  )
}

// ── Stopwatch ────────────────────────────────────────────────────────────────

function StopwatchTab() {
  const { t } = useI18n()
  const [running, setRunning] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const startRef = useRef<number>(0)
  const frameRef = useRef<number>(0)

  const start = () => {
    startRef.current = Date.now() - elapsed
    setRunning(true)
    const tick = () => {
      setElapsed(Date.now() - startRef.current)
      frameRef.current = requestAnimationFrame(tick)
    }
    frameRef.current = requestAnimationFrame(tick)
  }

  const stop = () => {
    setRunning(false)
    cancelAnimationFrame(frameRef.current)
  }

  const reset = () => {
    stop()
    setElapsed(0)
  }

  const mm = Math.floor(elapsed / 60000)
  const ss = Math.floor((elapsed % 60000) / 1000)
  const ms = Math.floor((elapsed % 1000) / 10)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 32, padding: '32px 0' }}>
      <div style={{ fontSize: 64, fontWeight: 800, fontVariantNumeric: 'tabular-nums', letterSpacing: -2 }}>
        {String(mm).padStart(2, '0')}:{String(ss).padStart(2, '0')}
        <span style={{ fontSize: 32, color: 'var(--text2)' }}>.{String(ms).padStart(2, '0')}</span>
      </div>
      <div style={{ display: 'flex', gap: 12, width: '100%' }}>
        {running ? (
          <button
            onPointerDown={(e) => { e.preventDefault(); stop() }}
            style={{ flex: 1, height: 56, borderRadius: 12, border: 'none', background: 'var(--danger)', color: '#fff', fontSize: 18, fontWeight: 800, cursor: 'pointer' }}
          >{t('timer.stop')}</button>
        ) : (
          <button
            onPointerDown={(e) => { e.preventDefault(); start() }}
            style={{ flex: 1, height: 56, borderRadius: 12, border: 'none', background: 'var(--accent)', color: 'var(--black)', fontSize: 18, fontWeight: 800, cursor: 'pointer' }}
          >{t('timer.start')}</button>
        )}
        <button
          onPointerDown={(e) => { e.preventDefault(); reset() }}
          style={{ width: 56, height: 56, borderRadius: 12, border: '2px solid var(--surface2)', background: 'transparent', color: 'var(--text2)', fontSize: 20, cursor: 'pointer' }}
        >↺</button>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────

export function Timer() {
  const { t } = useI18n()
  const [tab, setTab] = useState<TimerTab>('rest')

  const tabs: { key: TimerTab; label: string }[] = [
    { key: 'rest', label: t('timer.rest') },
    { key: 'hiit', label: t('timer.hiit') },
    { key: 'stopwatch', label: t('timer.stopwatch') },
  ]

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{t('timer.title')}</h1>

      {/* Tab switcher */}
      <div style={{ display: 'flex', background: 'var(--surface)', borderRadius: 12, padding: 4, gap: 4 }}>
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onPointerDown={(e) => { e.preventDefault(); setTab(key) }}
            style={{
              flex: 1,
              height: 40,
              borderRadius: 8,
              border: 'none',
              background: tab === key ? 'var(--surface2)' : 'transparent',
              color: tab === key ? 'var(--accent)' : 'var(--text2)',
              fontWeight: tab === key ? 700 : 500,
              fontSize: 14,
              cursor: 'pointer',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'rest' && <RestTab />}
      {tab === 'hiit' && <HIITTab />}
      {tab === 'stopwatch' && <StopwatchTab />}
    </div>
  )
}
