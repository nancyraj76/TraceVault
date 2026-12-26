import { useState } from 'react'
import {
  ArrowLeft,
  AudioLines,
  CheckCircle2,
  Clock3,
  FileAudio2,
  FileImage,
  FileText,
  FileVideo2,
  Fingerprint,
  History,
  LoaderCircle,
  LockKeyhole,
  ScanSearch,
  ShieldCheck,
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import DashboardSidebar from '../components/DashboardSidebar.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { useEvidence } from '../context/useEvidence.js'

const MODULES = [
  {
    id: 'integrity',
    title: 'File Integrity Check',
    description: 'Calculate a SHA-256 digest from the selected file contents.',
    status: 'Available now',
    icon: Fingerprint,
  },
  {
    id: 'deepfake',
    title: 'Deepfake Analysis',
    description: 'Prepare image and video review for manipulation signals.',
    status: 'Backend required',
    icon: ScanSearch,
  },
  {
    id: 'audio',
    title: 'Audio Examination',
    description: 'Prepare audio review for synthetic or edited speech.',
    status: 'Backend required',
    icon: AudioLines,
  },
  {
    id: 'history',
    title: 'Evidence History',
    description: 'Review events recorded in this browser session.',
    status: 'Session events',
    icon: History,
  },
]

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let value = bytes / 1024
  let unitIndex = 0
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${units[unitIndex]}`
}

function formatTimestamp(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Unknown time'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

function FileTypeIcon({ type }) {
  const Icon = type === 'Image' ? FileImage
    : type === 'Video' ? FileVideo2
      : type === 'Audio' ? FileAudio2
        : FileText
  return <Icon className="h-4 w-4" aria-hidden="true" />
}

function ModuleCard({ module, active, onSelect }) {
  const Icon = module.icon
  const isBackendModule = module.id === 'deepfake' || module.id === 'audio'

  return (
    <button
      className={`flex min-h-28 w-full items-start gap-3 rounded-2xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)] ${active ? 'border-[var(--tv-accent)] bg-[var(--tv-accent-muted)] shadow-[0_8px_22px_var(--tv-shadow-card-soft)] ring-2 ring-[var(--tv-selection-bg)]' : 'border-[var(--tv-border)] bg-[var(--tv-offwhite)] hover:border-[var(--tv-accent)] hover:bg-[var(--tv-accent-muted)]'}`}
      type="button"
      aria-pressed={active}
      onClick={onSelect}
    >
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--tv-lavender)] text-[var(--tv-accent)]"><Icon className="h-[17px] w-[17px]" strokeWidth={1.8} aria-hidden="true" /></span>
      <span className="min-w-0">
        <span className="block text-xs font-semibold text-[var(--tv-navy)]">{module.title}</span>
        <span className="mt-1 block text-[10px] leading-relaxed text-[var(--tv-ink-62)]">{module.description}</span>
        <span className={`mt-2 inline-flex items-center gap-1 text-[9px] font-semibold ${isBackendModule ? 'text-[var(--tv-ink-53)]' : 'text-[var(--tv-success)]'}`}>
          {isBackendModule ? <LockKeyhole className="h-3 w-3" aria-hidden="true" /> : <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
          {module.status}
        </span>
      </span>
    </button>
  )
}

function AnalysisPage() {
  const navigate = useNavigate()
  const { uploads, calculateHashForUpload } = useEvidence()
  const analysisFiles = uploads.filter((record) => record.source === 'upload' && record.file)
  const [selectedId, setSelectedId] = useState('')
  const [activeModule, setActiveModule] = useState('integrity')
  const [isRunning, setIsRunning] = useState(false)
  const [runResult, setRunResult] = useState(null)
  const [errorMessage, setErrorMessage] = useState('')

  const selectedRecord = analysisFiles.find((record) => record.id === selectedId) || analysisFiles[0] || null
  const currentResult = runResult?.fileId === selectedRecord?.id && runResult?.module === activeModule ? runResult : null
  const selectedModule = MODULES.find((module) => module.id === activeModule)

  function selectFile(event) {
    setSelectedId(event.target.value)
    setRunResult(null)
    setErrorMessage('')
  }

  function selectModule(moduleId) {
    setActiveModule(moduleId)
    setRunResult(null)
    setErrorMessage('')
  }

  async function startSelectedModule() {
    if (!selectedRecord) return
    setErrorMessage('')

    if (activeModule === 'integrity') {
      setIsRunning(true)
      try {
        const { hash, calculatedAt } = await calculateHashForUpload(selectedRecord.id, selectedRecord.file)
        setRunResult({ fileId: selectedRecord.id, module: activeModule, hash, calculatedAt })
      } catch {
        setErrorMessage('SHA-256 could not be calculated in this browser. The file remains pending review.')
      } finally {
        setIsRunning(false)
      }
      return
    }

    if (activeModule === 'history') {
      setRunResult({ fileId: selectedRecord.id, module: activeModule })
    }
  }

  return (
    <div className="min-h-screen bg-[var(--tv-lavender)] text-[var(--tv-navy)]">
      <DashboardSidebar
        activeSection="Analysis"
        onSelect={() => {}}
        onSectionNavigate={(section) => navigate('/dashboard', { state: { activeSection: section } })}
      />
      <main className="min-w-0 lg:ml-64">
        <div className="mx-auto w-full max-w-[1440px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
          <header className="mb-8 flex flex-col gap-5 sm:mb-9 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--tv-ink-53)]">Workspace / Analysis</p>
              <h1 className="m-0 text-3xl font-semibold tracking-[-0.055em] text-[var(--tv-navy)] sm:text-[2.15rem]">Evidence Analysis</h1>
              <p className="mb-0 mt-2 max-w-2xl text-sm leading-relaxed text-[var(--tv-ink-68)]">Run local file integrity checks and review session history. AI analysis needs a backend connection.</p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <Link className="inline-flex min-h-10 items-center gap-2 rounded-xl px-2.5 text-xs font-semibold text-[var(--tv-ink-68)] no-underline transition hover:bg-[var(--tv-ink-07)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)] sm:px-3" to="/dashboard">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Back to Dashboard</span>
                <span className="sm:hidden">Dashboard</span>
              </Link>
              <ThemeToggle />
            </div>
          </header>

          {analysisFiles.length === 0 ? (
            <section className="grid min-h-[48vh] place-items-center rounded-3xl border border-[var(--tv-border)] bg-[var(--tv-offwhite)] px-5 py-12 text-center shadow-[0_10px_30px_var(--tv-shadow-panel-soft)]" aria-labelledby="analysis-empty-title">
              <div className="max-w-md">
                <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--tv-accent-muted)] text-[var(--tv-navy)]"><FileText className="h-5 w-5" aria-hidden="true" /></span>
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--tv-ink-53)]">No uploaded evidence</p>
                <h2 className="m-0 text-xl font-semibold tracking-[-0.04em] text-[var(--tv-navy)]" id="analysis-empty-title">Add a file to get started</h2>
                <p className="mb-0 mt-3 text-xs leading-relaxed text-[var(--tv-ink-62)]">Illustrative sample rows do not include file contents and cannot be analyzed. Upload an image, video, audio file, or document to your Evidence Vault first.</p>
                <Link className="mt-6 inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--tv-action-bg)] px-4 text-xs font-semibold text-[var(--tv-action-fg)] no-underline transition hover:bg-[var(--tv-action-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]" to="/evidence-vault">Go to Evidence Vault<FileText className="h-3.5 w-3.5" aria-hidden="true" /></Link>
              </div>
            </section>
          ) : (
            <>
              <section className="mb-6 rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-offwhite)] p-4 shadow-[0_8px_24px_var(--tv-shadow-panel-soft)] sm:p-5" aria-labelledby="selected-evidence-title">
                <div className="mb-3 flex items-center gap-2"><FileText className="h-4 w-4 text-[var(--tv-accent)]" aria-hidden="true" /><h2 className="m-0 text-xs font-semibold text-[var(--tv-navy)]" id="selected-evidence-title">Select evidence</h2></div>
                <label className="sr-only" htmlFor="analysis-evidence-select">Choose an uploaded evidence file</label>
                <select className="min-h-11 w-full rounded-xl border border-[var(--tv-border)] bg-[var(--tv-white)] px-3 text-xs text-[var(--tv-navy)] outline-none focus:border-[var(--tv-accent)] focus:ring-4 focus:ring-[var(--tv-shadow-focus)]" id="analysis-evidence-select" value={selectedRecord?.id || ''} onChange={selectFile}>
                  {analysisFiles.map((record) => <option value={record.id} key={record.id}>{record.name} · {record.type} · {formatBytes(record.sizeBytes)}</option>)}
                </select>
                {selectedRecord && (
                  <div className="mt-3 flex flex-col gap-3 rounded-xl bg-[var(--tv-lavender)] p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--tv-offwhite)] text-[var(--tv-accent)]"><FileTypeIcon type={selectedRecord.type} /></span>
                      <div className="min-w-0"><p className="m-0 truncate text-xs font-semibold text-[var(--tv-navy)]" title={selectedRecord.name}>{selectedRecord.name}</p><p className="mb-0 mt-1 text-[10px] text-[var(--tv-ink-53)]">{selectedRecord.type} · {formatBytes(selectedRecord.sizeBytes)}</p></div>
                    </div>
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--tv-border)] bg-[var(--tv-offwhite)] px-2.5 py-1 text-[9px] font-medium text-[var(--tv-ink-62)]"><Clock3 className="h-3 w-3" aria-hidden="true" />Pending review</span>
                  </div>
                )}
              </section>

              <div className="grid items-start gap-5 xl:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.5fr)] xl:gap-6">
                <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1" aria-label="Analysis modules">
                  {MODULES.map((module) => <ModuleCard key={module.id} module={module} active={activeModule === module.id} onSelect={() => selectModule(module.id)} />)}
                </section>

                <section className="min-h-[390px] rounded-3xl border border-[var(--tv-border)] bg-[var(--tv-offwhite)] p-5 shadow-[0_10px_30px_var(--tv-shadow-panel-soft)] sm:p-7" aria-live="polite" aria-labelledby="module-panel-title">
                  <div className="mb-5 flex flex-col gap-3 border-b border-[var(--tv-border)] pb-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-3">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--tv-accent-muted)] text-[var(--tv-navy)]"><selectedModule.icon className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" /></span>
                      <div><p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.13em] text-[var(--tv-ink-53)]">Selected module</p><h2 className="m-0 text-base font-semibold tracking-[-0.025em] text-[var(--tv-navy)]" id="module-panel-title">{selectedModule.title}</h2></div>
                    </div>
                    <span className={`w-fit rounded-full px-2.5 py-1 text-[9px] font-semibold ${activeModule === 'integrity' ? 'bg-[var(--tv-verified-bg)] text-[var(--tv-success)]' : activeModule === 'history' ? 'bg-[var(--tv-accent-muted)] text-[var(--tv-navy)]' : 'bg-[var(--tv-verified-bg)] text-[var(--tv-ink-62)]'}`}>{selectedModule.status}</span>
                  </div>

                  {activeModule === 'integrity' && (
                    <div>
                      <div className="mb-5 flex items-start gap-3 rounded-2xl bg-[var(--tv-lavender)] p-4">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--tv-accent)]" aria-hidden="true" />
                        <p className="m-0 text-[11px] leading-relaxed text-[var(--tv-ink-62)]">SHA-256 produces a fixed-length digest from the selected file’s actual contents. It can help compare file bytes over time; calculating a digest does not establish authenticity or verify who created the file.</p>
                      </div>
                      <button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--tv-action-bg)] px-4 text-xs font-semibold text-[var(--tv-action-fg)] transition hover:bg-[var(--tv-action-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)] disabled:cursor-wait disabled:opacity-60" type="button" disabled={isRunning || !selectedRecord.file} onClick={() => { void startSelectedModule() }}>
                        {isRunning ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Fingerprint className="h-4 w-4" aria-hidden="true" />}
                        {isRunning ? 'Calculating SHA-256…' : 'Run integrity check'}
                      </button>
                      {errorMessage && <p className="mb-0 mt-3 text-xs text-[var(--tv-error)]" role="alert">{errorMessage}</p>}
                      {currentResult && (
                        <div className="mt-5 rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-white)] p-4 sm:p-5">
                          <p className="mb-2 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--tv-success)]"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />Digest calculated</p>
                          <p className="mb-1 text-[10px] font-semibold text-[var(--tv-ink-53)]">SHA-256</p>
                          <p className="m-0 break-all rounded-xl bg-[var(--tv-lavender)] p-3 font-mono text-[11px] leading-relaxed text-[var(--tv-navy)]">{currentResult.hash}</p>
                          <p className="mb-0 mt-3 text-[10px] leading-relaxed text-[var(--tv-ink-53)]">Calculated from {selectedRecord.name} in this browser at {formatTimestamp(currentResult.calculatedAt)}. This result is a digest only; no authenticity verdict was produced.</p>
                        </div>
                      )}
                    </div>
                  )}

                  {activeModule === 'deepfake' && (
                    <div className="rounded-2xl border border-dashed border-[var(--tv-border)] bg-[var(--tv-lavender)] p-5 sm:p-6">
                      <div className="flex items-start gap-3"><ScanSearch className="mt-0.5 h-5 w-5 shrink-0 text-[var(--tv-accent)]" aria-hidden="true" /><div><h3 className="m-0 text-sm font-semibold text-[var(--tv-navy)]">AI image and video analysis is unavailable</h3><p className="mb-0 mt-2 text-xs leading-relaxed text-[var(--tv-ink-62)]">Deepfake detection requires a backend model connection. TraceVault has not analyzed this file and does not have a score or authenticity verdict to show.</p>{selectedRecord.type !== 'Image' && selectedRecord.type !== 'Video' && <p className="mb-0 mt-3 text-[10px] font-medium text-[var(--tv-ink-53)]">This module is intended for images and video; the selected file is {selectedRecord.type.toLowerCase()}.</p>}</div></div>
                    </div>
                  )}

                  {activeModule === 'audio' && (
                    <div className="rounded-2xl border border-dashed border-[var(--tv-border)] bg-[var(--tv-lavender)] p-5 sm:p-6">
                      <div className="flex items-start gap-3"><AudioLines className="mt-0.5 h-5 w-5 shrink-0 text-[var(--tv-accent)]" aria-hidden="true" /><div><h3 className="m-0 text-sm font-semibold text-[var(--tv-navy)]">AI audio detection is pending</h3><p className="mb-0 mt-2 text-xs leading-relaxed text-[var(--tv-ink-62)]">Audio authenticity analysis requires backend integration. No speech synthesis or manipulation findings are generated in this browser-only phase.</p>{selectedRecord.type !== 'Audio' && <p className="mb-0 mt-3 text-[10px] font-medium text-[var(--tv-ink-53)]">This module is intended for audio; the selected file is {selectedRecord.type.toLowerCase()}.</p>}</div></div>
                    </div>
                  )}

                  {activeModule === 'history' && (
                    <div>
                      <div className="mb-5 rounded-2xl bg-[var(--tv-lavender)] p-4 text-[11px] leading-relaxed text-[var(--tv-ink-62)]">This list shows frontend events recorded for this uploaded file during the current session. A complete evidence history requires backend persistence.</div>
                      <button className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[var(--tv-action-bg)] px-4 text-xs font-semibold text-[var(--tv-action-fg)] transition hover:bg-[var(--tv-action-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]" type="button" onClick={() => { void startSelectedModule() }}><History className="h-4 w-4" aria-hidden="true" />View recorded events</button>
                      {currentResult && (
                        <div className="mt-5 rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-white)] p-4 sm:p-5">
                          <h3 className="m-0 text-xs font-semibold text-[var(--tv-navy)]">Session events for {selectedRecord.name}</h3>
                          {selectedRecord.history?.length ? (
                            <ol className="mb-0 mt-4 grid gap-4 border-l border-[var(--tv-border)] pl-4">
                              {selectedRecord.history.map((event) => <li className="relative text-[11px] text-[var(--tv-ink-68)]" key={event.id}><span className="absolute -left-[21px] top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--tv-offwhite)] bg-[var(--tv-accent)]" aria-hidden="true" /><span className="font-medium text-[var(--tv-navy)]">{event.label}</span><span className="mt-1 block text-[10px] text-[var(--tv-ink-53)]">{formatTimestamp(event.date)}</span></li>)}
                            </ol>
                          ) : <p className="mb-0 mt-3 text-[11px] text-[var(--tv-ink-62)]">No frontend events have been recorded for this file.</p>}
                          <p className="mb-0 mt-4 border-t border-[var(--tv-border)] pt-3 text-[10px] leading-relaxed text-[var(--tv-ink-53)]">This is session activity, not a chain-of-custody record.</p>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              </div>
            </>
          )}

          <footer className="mt-10 flex flex-col gap-2 border-t border-[var(--tv-border)] pt-5 text-[10px] text-[var(--tv-ink-48)] sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 TraceVault · Demo workspace</span>
            <Link className="inline-flex items-center gap-1.5 font-medium text-[var(--tv-ink-62)] no-underline hover:text-[var(--tv-navy)]" to="/evidence-vault">Open Evidence Vault<ArrowLeft className="h-3 w-3 rotate-180" aria-hidden="true" /></Link>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default AnalysisPage
