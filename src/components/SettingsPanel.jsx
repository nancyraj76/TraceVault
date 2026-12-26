import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Flag,
  Moon,
  Palette,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import ThemeToggle from './ThemeToggle.jsx'
import { useTheme } from '../context/useTheme.js'
import { useEvidence } from '../context/useEvidence.js'

const SETTINGS_SECTIONS = [
  { id: 'appearance', label: 'Appearance', description: 'Light and dark theme', icon: Palette },
  { id: 'profile', label: 'Profile', description: 'Demo workspace details', icon: UserRound },
  { id: 'notifications', label: 'Notifications', description: 'Frontend-only preferences', icon: Bell },
  { id: 'privacy', label: 'Privacy & Data', description: 'Temporary files and chats', icon: ShieldCheck },
  { id: 'help', label: 'Help & Support', description: 'Assistant and workspace help', icon: CircleHelp },
  { id: 'report', label: 'Report a Problem', description: 'Send demo feedback', icon: Flag },
]

const FOCUSABLE_SELECTOR = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'

function trapTabKey(event, dialogRef) {
  if (event.key !== 'Tab') return

  const dialog = dialogRef.current
  const focusableElements = [...dialog.querySelectorAll(FOCUSABLE_SELECTOR)]
  if (!focusableElements.length) {
    event.preventDefault()
    dialog.focus()
    return
  }

  const firstElement = focusableElements[0]
  const lastElement = focusableElements[focusableElements.length - 1]
  const focusIsOnDialog = document.activeElement === dialog

  if (event.shiftKey && (document.activeElement === firstElement || focusIsOnDialog)) {
    event.preventDefault()
    lastElement.focus()
  } else if (!event.shiftKey && (document.activeElement === lastElement || focusIsOnDialog)) {
    event.preventDefault()
    firstElement.focus()
  }
}

function ClearUploadsDialog({ count, onCancel, onConfirm, returnFocusRef }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const previousFocus = document.activeElement
    const fallbackFocusTarget = returnFocusRef.current
    dialogRef.current?.focus()
    return () => {
      if (previousFocus?.isConnected && !previousFocus.disabled) previousFocus.focus?.()
      else fallbackFocusTarget?.focus?.()
    }
  }, [returnFocusRef])

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      onCancel()
      return
    }

    if (event.key === 'Tab') {
      event.stopPropagation()
      trapTabKey(event, dialogRef)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[1px]"
      onPointerDown={(event) => { if (event.target === event.currentTarget) onCancel() }}
    >
      <section
        className="w-full max-w-sm rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-offwhite)] p-5 shadow-[0_24px_70px_var(--tv-shadow-menu)]"
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="clear-uploads-title"
        aria-describedby="clear-uploads-description"
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--tv-verified-bg)] text-[var(--tv-error)]" aria-hidden="true">
            <Trash2 className="h-4 w-4" />
          </span>
          <button
            className="grid h-8 w-8 place-items-center rounded-lg text-[var(--tv-ink-53)] transition hover:bg-[var(--tv-ink-07)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
            type="button"
            aria-label="Cancel clearing uploaded files"
            onClick={onCancel}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <h3 className="m-0 text-base font-semibold text-[var(--tv-navy)]" id="clear-uploads-title">Clear uploaded session files?</h3>
        <p className="mb-0 mt-2 text-xs leading-relaxed text-[var(--tv-ink-68)]" id="clear-uploads-description">
          This removes {count} uploaded {count === 1 ? 'file' : 'files'} and their local previews from this browser session. Sample records are not affected.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            className="min-h-10 rounded-xl border border-[var(--tv-border)] px-3.5 text-xs font-semibold text-[var(--tv-navy)] transition hover:bg-[var(--tv-ink-07)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            className="min-h-10 rounded-xl bg-[var(--tv-error)] px-3.5 text-xs font-semibold text-white transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
            type="button"
            onClick={onConfirm}
          >
            Clear files
          </button>
        </div>
      </section>
    </div>
  )
}

function PreferenceToggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--tv-border)] py-3 last:border-b-0">
      <div>
        <p className="m-0 text-xs font-semibold text-[var(--tv-navy)]">{label}</p>
        <p className="mb-0 mt-1 text-[11px] leading-relaxed text-[var(--tv-ink-53)]">{description}</p>
      </div>
      <button
        className={'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)] ' + (checked ? 'bg-[var(--tv-action-bg)]' : 'bg-[var(--tv-ink-24)]')}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
      >
        <span className={'h-5 w-5 rounded-full bg-[var(--tv-white)] shadow-sm transition-transform ' + (checked ? 'translate-x-5' : 'translate-x-0')} aria-hidden="true" />
      </button>
    </div>
  )
}

function SettingsPanel({ open, onClose }) {
  const dialogRef = useRef(null)
  const previousSectionRef = useRef(null)
  const privacyHeadingRef = useRef(null)
  const { theme } = useTheme()
  const { uploads, removeUpload } = useEvidence()
  const [activeSection, setActiveSection] = useState(null)
  const [isClearDialogOpen, setIsClearDialogOpen] = useState(false)
  const [clearNotice, setClearNotice] = useState('')
  const [notificationPreferences, setNotificationPreferences] = useState({
    integrityReminders: true,
    productUpdates: false,
    weeklySummary: false,
  })
  const [report, setReport] = useState({ category: '', subject: '', description: '' })
  const [reportSubmitted, setReportSubmitted] = useState(false)

  const closePanel = useCallback(() => {
    setActiveSection(null)
    previousSectionRef.current = null
    onClose()
  }, [onClose])

  useEffect(() => {
    if (!open) return undefined

    const previousFocus = document.activeElement
    dialogRef.current?.focus()
    return () => previousFocus?.focus?.()
  }, [open])

  useEffect(() => {
    if (!open) return

    if (activeSection) {
      previousSectionRef.current = activeSection
      dialogRef.current?.querySelector('[data-settings-title]')?.focus()
      return
    }

    if (previousSectionRef.current) {
      const previousSection = previousSectionRef.current
      previousSectionRef.current = null
      dialogRef.current?.querySelector('[data-settings-section="' + previousSection + '"]')?.focus()
    }
  }, [activeSection, open])

  const handleDialogKeyDown = useCallback((event) => {
    if (event.key === 'Escape' && !isClearDialogOpen) {
      event.preventDefault()
      closePanel()
      return
    }

    if (!isClearDialogOpen) trapTabKey(event, dialogRef)
  }, [closePanel, isClearDialogOpen])

  const cancelClearDialog = useCallback(() => setIsClearDialogOpen(false), [])

  const clearSessionUploads = useCallback(() => {
    uploads.forEach((upload) => removeUpload(upload.id))
    setClearNotice('Uploaded session files have been removed from this browser session.')
    setIsClearDialogOpen(false)
  }, [removeUpload, uploads])

  function updateNotificationPreference(key, value) {
    setNotificationPreferences((current) => ({ ...current, [key]: value }))
  }

  function updateReportField(field, value) {
    setReport((current) => ({ ...current, [field]: value }))
    setReportSubmitted(false)
  }

  function submitReport(event) {
    event.preventDefault()
    setReportSubmitted(true)
    setReport({ category: '', subject: '', description: '' })
  }

  if (!open) return null

  const selectedSection = SETTINGS_SECTIONS.find((section) => section.id === activeSection)

  return (
    <div
      className="fixed inset-0 z-[70] flex justify-end bg-slate-950/40 backdrop-blur-[1px]"
      onPointerDown={(event) => { if (event.target === event.currentTarget) closePanel() }}
    >
      <aside
        className="flex h-full max-h-screen w-full max-w-[30rem] flex-col border-l border-[var(--tv-border)] bg-[var(--tv-offwhite)] text-[var(--tv-navy)] shadow-[0_24px_70px_var(--tv-shadow-menu)]"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-panel-title"
        tabIndex={-1}
        onKeyDown={handleDialogKeyDown}
      >
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-[var(--tv-border)] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            {selectedSection && (
              <button
                className="mb-2 inline-flex min-h-8 items-center gap-1.5 rounded-lg px-1.5 text-[11px] font-semibold text-[var(--tv-ink-62)] transition hover:bg-[var(--tv-ink-07)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
                type="button"
                onClick={() => setActiveSection(null)}
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Settings
              </button>
            )}
            <h2 className="m-0 text-lg font-semibold tracking-[-0.035em]" id="settings-panel-title" data-settings-title tabIndex={-1}>{selectedSection?.label ?? 'Settings'}</h2>
            <p className="mb-0 mt-1 text-[11px] leading-relaxed text-[var(--tv-ink-53)]">
              {selectedSection?.description ?? 'Manage your TraceVault demo workspace.'}
            </p>
          </div>
          <button
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-[var(--tv-ink-53)] transition hover:bg-[var(--tv-ink-07)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
            type="button"
            aria-label="Close settings"
            onClick={closePanel}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {!selectedSection && (
            <nav className="grid gap-1" aria-label="Settings sections">
              {SETTINGS_SECTIONS.map(({ id, label, description, icon: Icon }) => (
                <button
                  className="flex min-h-[68px] w-full items-center gap-3 rounded-xl px-3 text-left transition hover:bg-[var(--tv-lavender)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
                  type="button"
                  key={id}
                  data-settings-section={id}
                  onClick={() => setActiveSection(id)}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--tv-accent-muted)] text-[var(--tv-navy)]" aria-hidden="true">
                    <Icon className="h-4 w-4" strokeWidth={1.8} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-[var(--tv-navy)]">{label}</span>
                    <span className="mt-1 block text-[11px] text-[var(--tv-ink-53)]">{description}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--tv-ink-38)]" aria-hidden="true" />
                </button>
              ))}
            </nav>
          )}

          {activeSection === 'appearance' && (
            <section aria-labelledby="settings-appearance-title">
              <h3 className="m-0 text-sm font-semibold" id="settings-appearance-title">Appearance</h3>
              <p className="mb-4 mt-1 text-xs leading-relaxed text-[var(--tv-ink-62)]">Choose the Light or Dark theme used across TraceVault.</p>
              <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-white)] px-4 py-3">
                <div className="flex items-center gap-3">
                  {theme === 'dark' ? <Moon className="h-4 w-4 text-[var(--tv-accent)]" aria-hidden="true" /> : <Palette className="h-4 w-4 text-[var(--tv-accent)]" aria-hidden="true" />}
                  <div>
                    <p className="m-0 text-xs font-semibold">{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</p>
                    <p className="mb-0 mt-1 text-[11px] text-[var(--tv-ink-53)]">Current theme</p>
                  </div>
                </div>
                <ThemeToggle />
              </div>
            </section>
          )}

          {activeSection === 'profile' && (
            <section aria-labelledby="settings-profile-title">
              <h3 className="m-0 text-sm font-semibold" id="settings-profile-title">Profile</h3>
              <p className="mb-4 mt-1 text-xs leading-relaxed text-[var(--tv-ink-62)]">This is sample profile information for the demo workspace.</p>
              <dl className="m-0 divide-y divide-[var(--tv-border)] rounded-xl border border-[var(--tv-border)] bg-[var(--tv-white)] px-4">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[11px] text-[var(--tv-ink-53)]">Profile name</dt>
                  <dd className="m-0 text-xs font-semibold">Demo user</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[11px] text-[var(--tv-ink-53)]">Workspace</dt>
                  <dd className="m-0 text-xs font-semibold">Sample workspace</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-[11px] text-[var(--tv-ink-53)]">Account type</dt>
                  <dd className="m-0 text-xs font-semibold">Demo only</dd>
                </div>
              </dl>
              <p className="mb-0 mt-3 text-[11px] leading-relaxed text-[var(--tv-ink-53)]">Profile details are read-only. No account profile service is connected.</p>
            </section>
          )}

          {activeSection === 'notifications' && (
            <section aria-labelledby="settings-notifications-title">
              <h3 className="m-0 text-sm font-semibold" id="settings-notifications-title">Notification preferences</h3>
              <p className="mb-3 mt-1 text-xs leading-relaxed text-[var(--tv-ink-62)]">These switches are frontend preferences only. No notifications are sent.</p>
              <div className="rounded-xl border border-[var(--tv-border)] bg-[var(--tv-white)] px-4">
                <PreferenceToggle
                  label="Integrity reminders"
                  description="Show a reminder to review evidence status."
                  checked={notificationPreferences.integrityReminders}
                  onChange={(value) => updateNotificationPreference('integrityReminders', value)}
                />
                <PreferenceToggle
                  label="Product updates"
                  description="Opt in to sample update preferences."
                  checked={notificationPreferences.productUpdates}
                  onChange={(value) => updateNotificationPreference('productUpdates', value)}
                />
                <PreferenceToggle
                  label="Weekly summary"
                  description="Preview a weekly activity summary preference."
                  checked={notificationPreferences.weeklySummary}
                  onChange={(value) => updateNotificationPreference('weeklySummary', value)}
                />
              </div>
            </section>
          )}

          {activeSection === 'privacy' && (
            <section aria-labelledby="settings-privacy-title">
              <h3 className="m-0 text-sm font-semibold" id="settings-privacy-title" ref={privacyHeadingRef} tabIndex={-1}>Privacy &amp; Data</h3>
              <div className="mt-3 space-y-3 text-xs leading-relaxed text-[var(--tv-ink-68)]">
                <p className="m-0">Uploaded files and their previews are held in browser memory for this session. They are not uploaded to a server and are cleared when the app session ends or the page is refreshed.</p>
                <p className="m-0">AI Assistant conversations stay in React memory on the Assistant page. They are not permanently saved and disappear when you leave that page or refresh.</p>
              </div>
              <div className="mt-5 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-white)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="m-0 text-xs font-semibold">Uploaded session files</p>
                    <p className="mb-0 mt-1 text-[11px] text-[var(--tv-ink-53)]">{uploads.length} {uploads.length === 1 ? 'file' : 'files'} currently held in memory.</p>
                  </div>
                  <Trash2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tv-ink-48)]" aria-hidden="true" />
                </div>
                <button
                  className="mt-3 min-h-9 rounded-lg border border-[var(--tv-border)] px-3 text-[11px] font-semibold text-[var(--tv-error)] transition hover:bg-[var(--tv-verified-bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)] disabled:cursor-not-allowed disabled:opacity-50"
                  type="button"
                  disabled={uploads.length === 0}
                  onClick={() => { setClearNotice(''); setIsClearDialogOpen(true) }}
                >
                  Clear uploaded session files
                </button>
                {uploads.length === 0 && <p className="mb-0 mt-2 text-[10px] text-[var(--tv-ink-48)]">There are no uploaded files to clear.</p>}
                {clearNotice && <p className="mb-0 mt-2 text-[11px] text-[var(--tv-success)]" role="status">{clearNotice}</p>}
              </div>
              <p className="mb-0 mt-3 text-[10px] leading-relaxed text-[var(--tv-ink-48)]">Illustrative sample records are not uploaded files and cannot be removed here.</p>
            </section>
          )}

          {activeSection === 'help' && (
            <section aria-labelledby="settings-help-title">
              <h3 className="m-0 text-sm font-semibold" id="settings-help-title">Help &amp; Support</h3>
              <p className="mb-4 mt-1 text-xs leading-relaxed text-[var(--tv-ink-62)]">Explore the available demo guidance and workspace tools.</p>
              <div className="grid gap-2">
                <Link className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-white)] px-4 text-xs font-semibold text-[var(--tv-navy)] no-underline transition hover:bg-[var(--tv-lavender)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]" to="/assistant">
                  TraceVault AI Assistant <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link className="flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[var(--tv-border)] bg-[var(--tv-white)] px-4 text-xs font-semibold text-[var(--tv-navy)] no-underline transition hover:bg-[var(--tv-lavender)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]" to="/evidence-vault">
                  Evidence Vault <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <p className="mb-0 mt-4 text-[11px] leading-relaxed text-[var(--tv-ink-53)]">The Assistant uses predefined demo replies and cannot inspect files, verify incidents, or provide emergency support.</p>
            </section>
          )}

          {activeSection === 'report' && (
            <section aria-labelledby="settings-report-title">
              <h3 className="m-0 text-sm font-semibold" id="settings-report-title">Report a Problem</h3>
              <p className="mb-4 mt-1 text-xs leading-relaxed text-[var(--tv-ink-62)]">Share feedback about this demo interface.</p>
              <form className="grid gap-3" onSubmit={submitReport}>
                <label className="grid gap-1.5 text-[11px] font-semibold text-[var(--tv-ink-68)]" htmlFor="settings-report-category">
                  Issue category
                  <select
                    className="min-h-10 rounded-lg border border-[var(--tv-border)] bg-[var(--tv-white)] px-3 text-xs font-normal text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--tv-focus-ring)]"
                    id="settings-report-category"
                    name="category"
                    required
                    value={report.category}
                    onChange={(event) => updateReportField('category', event.target.value)}
                  >
                    <option value="" disabled>Select a category</option>
                    <option value="evidence">Evidence workspace</option>
                    <option value="account">Account or access</option>
                    <option value="safety">Safety concern</option>
                    <option value="technical">Technical issue</option>
                    <option value="other">Other</option>
                  </select>
                </label>
                <label className="grid gap-1.5 text-[11px] font-semibold text-[var(--tv-ink-68)]" htmlFor="settings-report-subject">
                  Subject
                  <input
                    className="min-h-10 rounded-lg border border-[var(--tv-border)] bg-[var(--tv-white)] px-3 text-xs font-normal text-[var(--tv-navy)] placeholder:text-[var(--tv-ink-38)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--tv-focus-ring)]"
                    id="settings-report-subject"
                    name="subject"
                    type="text"
                    minLength={4}
                    maxLength={100}
                    required
                    value={report.subject}
                    onChange={(event) => updateReportField('subject', event.target.value)}
                    placeholder="Briefly describe the issue"
                  />
                </label>
                <label className="grid gap-1.5 text-[11px] font-semibold text-[var(--tv-ink-68)]" htmlFor="settings-report-description">
                  Description
                  <textarea
                    className="min-h-28 resize-y rounded-lg border border-[var(--tv-border)] bg-[var(--tv-white)] px-3 py-2.5 text-xs font-normal leading-relaxed text-[var(--tv-navy)] placeholder:text-[var(--tv-ink-38)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--tv-focus-ring)]"
                    id="settings-report-description"
                    name="description"
                    minLength={10}
                    maxLength={2000}
                    required
                    value={report.description}
                    onChange={(event) => updateReportField('description', event.target.value)}
                    placeholder="What happened? Please avoid including sensitive evidence or account credentials."
                  />
                </label>
                <p className="m-0 text-[10px] leading-relaxed text-[var(--tv-ink-53)]">Demo only: reports are not sent to a backend or stored permanently.</p>
                <button className="mt-1 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--tv-action-bg)] px-4 text-xs font-semibold text-[var(--tv-action-fg)] transition hover:bg-[var(--tv-action-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]" type="submit">
                  <Flag className="h-3.5 w-3.5" aria-hidden="true" /> Submit demo report
                </button>
                {reportSubmitted && (
                  <p className="m-0 flex items-start gap-2 rounded-lg bg-[var(--tv-accent-muted)] p-3 text-[11px] leading-relaxed text-[var(--tv-navy)]" role="status" aria-live="polite">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tv-success)]" aria-hidden="true" />
                    Demo submission complete. This report was not sent or stored.
                  </p>
                )}
              </form>
            </section>
          )}
        </div>
      </aside>

      {isClearDialogOpen && (
        <ClearUploadsDialog count={uploads.length} onCancel={cancelClearDialog} onConfirm={clearSessionUploads} returnFocusRef={privacyHeadingRef} />
      )}
    </div>
  )
}

export default SettingsPanel
