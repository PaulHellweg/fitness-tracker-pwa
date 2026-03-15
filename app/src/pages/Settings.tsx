import { useEffect, useState } from 'react'
import { useI18n } from '@/context/I18nContext'
import { db } from '@/lib/db'
import type { UserSettings } from '@/lib/db/schema'

export function Settings() {
  const { t, language, setLanguage } = useI18n()
  const [settings, setSettings] = useState<UserSettings | null>(null)
  const [showResetConfirm, setShowResetConfirm] = useState(false)

  useEffect(() => {
    db.settings.get('settings').then((s) => setSettings(s ?? null)).catch(() => {})
  }, [])

  const updateSetting = async <K extends keyof UserSettings>(
    key: K,
    value: UserSettings[K],
  ) => {
    await db.settings.update('settings', { [key]: value })
    setSettings((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  const exportData = async () => {
    const [exercises, sessions, loggedSets, templates, plans, bodyMetrics, personalRecords, settingsData] =
      await Promise.all([
        db.exercises.toArray(),
        db.sessions.toArray(),
        db.loggedSets.toArray(),
        db.templates.toArray(),
        db.plans.toArray(),
        db.bodyMetrics.toArray(),
        db.personalRecords.toArray(),
        db.settings.toArray(),
      ])

    const blob = new Blob(
      [JSON.stringify({ exercises, sessions, loggedSets, templates, plans, bodyMetrics, personalRecords, settings: settingsData }, null, 2)],
      { type: 'application/json' },
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fittrack-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importData = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json'
    input.onchange = async () => {
      const file = input.files?.[0]
      if (!file) return
      try {
        const text = await file.text()
        const data = JSON.parse(text) as {
          exercises?: unknown[]
          sessions?: unknown[]
          loggedSets?: unknown[]
          templates?: unknown[]
          plans?: unknown[]
          bodyMetrics?: unknown[]
          personalRecords?: unknown[]
        }
        // Merge strategy: bulkPut (upsert by id)
        if (data.exercises) await db.exercises.bulkPut(data.exercises as Parameters<typeof db.exercises.bulkPut>[0])
        if (data.sessions) await db.sessions.bulkPut(data.sessions as Parameters<typeof db.sessions.bulkPut>[0])
        if (data.loggedSets) await db.loggedSets.bulkPut(data.loggedSets as Parameters<typeof db.loggedSets.bulkPut>[0])
        if (data.templates) await db.templates.bulkPut(data.templates as Parameters<typeof db.templates.bulkPut>[0])
        if (data.plans) await db.plans.bulkPut(data.plans as Parameters<typeof db.plans.bulkPut>[0])
        if (data.bodyMetrics) await db.bodyMetrics.bulkPut(data.bodyMetrics as Parameters<typeof db.bodyMetrics.bulkPut>[0])
        if (data.personalRecords) await db.personalRecords.bulkPut(data.personalRecords as Parameters<typeof db.personalRecords.bulkPut>[0])
        alert('Import erfolgreich!')
      } catch {
        alert('Import fehlgeschlagen. Ungültige Datei.')
      }
    }
    input.click()
  }

  const resetAllData = async () => {
    await Promise.all([
      db.sessions.clear(),
      db.loggedSets.clear(),
      db.bodyMetrics.clear(),
      db.personalRecords.clear(),
    ])
    setShowResetConfirm(false)
    alert('Daten wurden zurückgesetzt.')
  }

  if (!settings) return null

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>{t('settings.title')}</h1>

      {/* Language */}
      <SettingSection>
        <SettingRow label={t('settings.language')}>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['de', 'en'] as const).map((lang) => (
              <button
                key={lang}
                onPointerDown={(e) => {
                  e.preventDefault()
                  void setLanguage(lang)
                  void updateSetting('language', lang)
                }}
                style={{
                  minWidth: 56,
                  height: 48,
                  borderRadius: 10,
                  border: language === lang ? '2px solid var(--accent)' : '2px solid var(--surface2)',
                  background: language === lang ? 'rgba(57,255,20,0.1)' : 'var(--surface)',
                  color: language === lang ? 'var(--accent)' : 'var(--text)',
                  fontWeight: 700,
                  fontSize: 15,
                  cursor: 'pointer',
                }}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>
        </SettingRow>
      </SettingSection>

      {/* Training */}
      <SettingSection>
        <SettingRow label={`${t('settings.defaultRest')} (${settings.defaultRestDuration}s)`}>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {[30, 60, 90, 120, 180].map((sec) => (
              <button
                key={sec}
                onPointerDown={(e) => {
                  e.preventDefault()
                  void updateSetting('defaultRestDuration', sec)
                }}
                style={{
                  minWidth: 56,
                  height: 48,
                  borderRadius: 10,
                  border: settings.defaultRestDuration === sec
                    ? '2px solid var(--accent)'
                    : '2px solid var(--surface2)',
                  background: settings.defaultRestDuration === sec
                    ? 'rgba(57,255,20,0.1)'
                    : 'transparent',
                  color: settings.defaultRestDuration === sec ? 'var(--accent)' : 'var(--text)',
                  fontWeight: 600,
                  fontSize: 14,
                  cursor: 'pointer',
                }}
              >
                {sec}s
              </button>
            ))}
          </div>
        </SettingRow>

        <SettingRow label={t('settings.autoStartTimer')}>
          <Toggle
            value={settings.autoStartTimer}
            onChange={(v) => void updateSetting('autoStartTimer', v)}
          />
        </SettingRow>

        <SettingRow label={t('settings.hapticFeedback')}>
          <Toggle
            value={settings.hapticFeedback}
            onChange={(v) => void updateSetting('hapticFeedback', v)}
          />
        </SettingRow>

        <SettingRow label={t('settings.weightUnit')}>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['kg', 'lbs'] as const).map((u) => (
              <button
                key={u}
                onPointerDown={(e) => { e.preventDefault(); void updateSetting('weightUnit', u) }}
                style={{
                  minWidth: 56,
                  height: 48,
                  borderRadius: 10,
                  border: settings.weightUnit === u ? '2px solid var(--accent)' : '2px solid var(--surface2)',
                  background: settings.weightUnit === u ? 'rgba(57,255,20,0.1)' : 'transparent',
                  color: settings.weightUnit === u ? 'var(--accent)' : 'var(--text)',
                  fontWeight: 700,
                  fontSize: 14,
                  cursor: 'pointer',
                }}
              >
                {u}
              </button>
            ))}
          </div>
        </SettingRow>
      </SettingSection>

      {/* Data */}
      <SettingSection>
        <div style={{ color: 'var(--text2)', fontSize: 13, fontWeight: 600, marginBottom: 12 }}>
          {t('settings.data')}
        </div>
        <button
          onPointerDown={(e) => { e.preventDefault(); void exportData() }}
          style={dataButtonStyle('var(--accent)', 'rgba(57,255,20,0.1)')}
        >
          {t('settings.exportData')}
        </button>
        <button
          onPointerDown={(e) => { e.preventDefault(); importData() }}
          style={{ ...dataButtonStyle('var(--text)', 'transparent'), marginTop: 10 }}
        >
          {t('settings.importData')}
        </button>
        <button
          onPointerDown={(e) => { e.preventDefault(); setShowResetConfirm(true) }}
          style={{ ...dataButtonStyle('var(--danger)', 'rgba(255,59,59,0.08)'), marginTop: 10 }}
        >
          {t('settings.resetData')}
        </button>
      </SettingSection>

      {/* Reset confirm modal */}
      {showResetConfirm && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.85)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
          }}
        >
          <div
            style={{
              background: 'var(--surface)',
              borderRadius: 16,
              padding: 24,
              width: '100%',
              maxWidth: 360,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 700 }}>{t('settings.resetConfirm')}</div>
            <button
              onPointerDown={(e) => { e.preventDefault(); void resetAllData() }}
              style={{ height: 56, borderRadius: 12, border: 'none', background: 'var(--danger)', color: '#fff', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}
            >
              {t('settings.resetYes')}
            </button>
            <button
              onPointerDown={(e) => { e.preventDefault(); setShowResetConfirm(false) }}
              style={{ height: 56, borderRadius: 12, border: '2px solid var(--surface2)', background: 'transparent', color: 'var(--text)', fontSize: 16, fontWeight: 700, cursor: 'pointer' }}
            >
              {t('settings.resetNo')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function SettingSection({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ background: 'var(--surface)', borderRadius: 16, padding: 16, display: 'flex', flexDirection: 'column', gap: 16 }}>
      {children}
    </div>
  )
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ fontSize: 15, fontWeight: 600 }}>{label}</div>
      {children}
    </div>
  )
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onPointerDown={(e) => { e.preventDefault(); onChange(!value) }}
      role="switch"
      aria-checked={value}
      style={{
        width: 56,
        height: 32,
        borderRadius: 16,
        border: 'none',
        background: value ? 'var(--accent)' : 'var(--surface2)',
        position: 'relative',
        cursor: 'pointer',
        transition: 'background 0.2s',
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: 3,
          left: value ? 27 : 3,
          width: 26,
          height: 26,
          borderRadius: 13,
          background: value ? 'var(--black)' : 'var(--text2)',
          transition: 'left 0.2s',
        }}
      />
    </button>
  )
}

function dataButtonStyle(color: string, bg: string): React.CSSProperties {
  return {
    width: '100%',
    height: 52,
    borderRadius: 12,
    border: `2px solid ${color}`,
    background: bg,
    color,
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  }
}
