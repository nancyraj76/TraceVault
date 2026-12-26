import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  ChevronDown,
  Heart,
  History,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import Brand from '../components/Brand.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import { ASSISTANT_CATEGORIES, getDemoResponse } from '../lib/assistantDemo.js'

const CATEGORY_ICONS = {
  about: BookOpen,
  'digital-safety': ShieldAlert,
  'emotional-support': Heart,
}

const CATEGORY_ICON_COLORS = {
  about: 'text-[var(--tv-accent)]',
  'digital-safety': 'text-[var(--tv-success)]',
  'emotional-support': 'text-[var(--tv-navy)]',
}

const FAQ_QUESTIONS = [
  { text: 'Tell me about TraceVault.', category: 'about' },
  { text: 'What is SHA-256?', category: 'about' },
  { text: 'How can I preserve digital evidence?', category: 'digital-safety' },
  { text: 'What should I do if someone shares a deepfake of me?', category: 'digital-safety' },
  { text: "I'm feeling unsafe online. Can you help?", category: 'emotional-support' },
  { text: 'What does a hash mismatch mean?', category: 'about' },
]

const INITIAL_MESSAGES = []

function makeConversationTitle(question) {
  const title = question.replace(/\s+/g, ' ').trim()
  return title.length > 48 ? `${title.slice(0, 47).trimEnd()}…` : title
}

function getConversationDateGroup(timestamp) {
  const date = new Date(timestamp)
  const today = new Date()
  const startOfDay = (value) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime()
  const daysAgo = Math.floor((startOfDay(today) - startOfDay(date)) / 86400000)

  if (daysAgo <= 0) return 'Today'
  if (daysAgo === 1) return 'Yesterday'
  if (daysAgo < 7) return 'Previous 7 days'
  return 'Earlier'
}

function AssistantMessage({ message }) {
  const isUser = message.role === 'user'

  return (
    <div className={`flex items-start gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <span className="mt-5 grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-[var(--tv-accent-muted)] text-[var(--tv-navy)]" aria-hidden="true">
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
        </span>
      )}
      <div className={`flex max-w-[min(88%,48rem)] flex-col gap-1.5 ${isUser ? 'items-end' : 'items-start'}`}>
        <span className="px-1 text-[10px] font-medium text-[var(--tv-ink-48)]">{isUser ? 'You' : 'TraceVault'}</span>
        <p className={`m-0 whitespace-pre-wrap rounded-2xl px-4 py-3 text-[13px] leading-[1.7] sm:px-5 ${isUser ? 'rounded-br-md bg-[var(--tv-action-bg)] text-[var(--tv-action-fg)]' : 'rounded-bl-md bg-[var(--tv-accent-muted)] text-[var(--tv-navy)]'}`}>
          {message.content}
        </p>
      </div>
    </div>
  )
}

function DemoTypingIndicator() {
  return (
    <div className="flex items-start gap-2.5" role="status" aria-label="Preparing a predefined demo response">
      <span className="mt-5 grid h-7 w-7 shrink-0 place-items-center rounded-xl bg-[var(--tv-accent-muted)] text-[var(--tv-navy)]" aria-hidden="true">
        <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
      </span>
      <span className="mt-5 flex items-center gap-2 rounded-2xl rounded-bl-md bg-[var(--tv-accent-muted)] px-4 py-3 text-xs text-[var(--tv-ink-53)]">
        <span className="flex items-center gap-1" aria-hidden="true">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--tv-accent)]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--tv-accent)] [animation-delay:150ms]" />
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--tv-accent)] [animation-delay:300ms]" />
        </span>
        Preparing a demo response...
      </span>
    </div>
  )
}

function CategoryChips({ selectedCategory, onSelect }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Assistant category">
      {ASSISTANT_CATEGORIES.map((category) => {
        const Icon = CATEGORY_ICONS[category.id]
        const isSelected = selectedCategory === category.id
        const label = category.id === 'digital-safety'
          ? 'Digital Safety'
          : category.id === 'emotional-support'
            ? 'Emotional Support'
            : 'About TraceVault'

        return (
          <button
            className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3.5 text-[11px] font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)] ${isSelected ? 'border-transparent bg-[var(--tv-accent-muted)] text-[var(--tv-navy)]' : 'border-[var(--tv-border)] bg-[var(--tv-offwhite)] text-[var(--tv-ink-68)] hover:bg-[var(--tv-accent-muted)]'}`}
            type="button"
            key={category.id}
            aria-pressed={isSelected}
            onClick={() => onSelect(category.id)}
          >
            <Icon className={`h-4 w-4 ${CATEGORY_ICON_COLORS[category.id]}`} strokeWidth={1.9} aria-hidden="true" />
            {label}
          </button>
        )
      })}
    </div>
  )
}

function AssistantPage() {
  const conversationPrefix = useId()
  const initialConversationId = `${conversationPrefix}-conversation-0`
  const conversationSequence = useRef(0)
  const [conversations, setConversations] = useState(() => [{
    id: initialConversationId,
    title: 'New chat',
    messages: INITIAL_MESSAGES,
    category: 'about',
    createdAt: 0,
    updatedAt: 0,
  }])
  const [activeConversationId, setActiveConversationId] = useState(initialConversationId)
  const [draft, setDraft] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('about')
  const [pendingConversationIds, setPendingConversationIds] = useState(() => new Set())
  const [isFaqOpen, setIsFaqOpen] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const transcriptRef = useRef(null)
  const faqTriggerRef = useRef(null)
  const faqPanelRef = useRef(null)
  const historyTriggerRef = useRef(null)
  const historyPanelRef = useRef(null)
  const timerRefs = useRef(new Map())
  const messageSequence = useRef(0)
  const currentConversation = conversations.find(({ id }) => id === activeConversationId) ?? conversations[0]
  const messages = currentConversation.messages
  const isTyping = pendingConversationIds.has(activeConversationId)
  const groupedHistory = useMemo(() => {
    const groups = new Map()
    const previousConversations = conversations
      .filter((conversation) => conversation.messages.some((message) => message.role === 'user'))
      .sort((first, second) => second.updatedAt - first.updatedAt)

    previousConversations.forEach((conversation) => {
      const label = getConversationDateGroup(conversation.updatedAt)
      if (!groups.has(label)) groups.set(label, [])
      groups.get(label).push(conversation)
    })

    return [...groups.entries()]
  }, [conversations])

  useEffect(() => {
    if (transcriptRef.current) transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight
  }, [messages, isTyping])

  useEffect(() => () => {
    timerRefs.current.forEach((timer) => window.clearTimeout(timer))
    timerRefs.current.clear()
  }, [])

  useEffect(() => {
    if (!isFaqOpen) return undefined

    function closeFaqFromOutside(event) {
      if (!faqPanelRef.current?.contains(event.target) && !faqTriggerRef.current?.contains(event.target)) {
        setIsFaqOpen(false)
      }
    }

    function closeFaqOnEscape(event) {
      if (event.key === 'Escape') setIsFaqOpen(false)
    }

    document.addEventListener('pointerdown', closeFaqFromOutside)
    document.addEventListener('keydown', closeFaqOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeFaqFromOutside)
      document.removeEventListener('keydown', closeFaqOnEscape)
    }
  }, [isFaqOpen])

  useEffect(() => {
    if (!isHistoryOpen) return undefined

    function closeHistoryFromOutside(event) {
      if (!historyPanelRef.current?.contains(event.target) && !historyTriggerRef.current?.contains(event.target)) {
        setIsHistoryOpen(false)
      }
    }

    function closeHistoryOnEscape(event) {
      if (event.key === 'Escape') setIsHistoryOpen(false)
    }

    document.addEventListener('pointerdown', closeHistoryFromOutside)
    document.addEventListener('keydown', closeHistoryOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeHistoryFromOutside)
      document.removeEventListener('keydown', closeHistoryOnEscape)
    }
  }, [isHistoryOpen])

  function makeMessage(role, content) {
    messageSequence.current += 1
    return { id: `${role}-${messageSequence.current}`, role, content }
  }

  function createConversation() {
    conversationSequence.current += 1
    const now = Date.now()
    return {
      id: `${conversationPrefix}-conversation-${conversationSequence.current}`,
      title: 'New chat',
      messages: INITIAL_MESSAGES,
      category: 'about',
      createdAt: now,
      updatedAt: now,
    }
  }

  function deleteConversation(conversationId) {
    const timer = timerRefs.current.get(conversationId)
    if (timer) window.clearTimeout(timer)
    timerRefs.current.delete(conversationId)
    setPendingConversationIds((current) => {
      const next = new Set(current)
      next.delete(conversationId)
      return next
    })

    const isActiveConversation = conversationId === activeConversationId
    const replacement = isActiveConversation ? createConversation() : null
    setConversations((current) => [
      ...current.filter((conversation) => conversation.id !== conversationId),
      ...(replacement ? [replacement] : []),
    ])

    if (replacement) {
      setActiveConversationId(replacement.id)
      setSelectedCategory('about')
      setDraft('')
    }
  }

  function startNewChat() {
    const conversation = createConversation()
    setConversations((current) => [conversation, ...current])
    setActiveConversationId(conversation.id)
    setSelectedCategory('about')
    setDraft('')
    setIsHistoryOpen(false)
  }

  function reopenConversation(conversation) {
    setActiveConversationId(conversation.id)
    setSelectedCategory(conversation.category)
    setDraft('')
    setIsHistoryOpen(false)
  }

  function selectCategory(category) {
    setSelectedCategory(category)
    setConversations((current) => current.map((conversation) => (
      conversation.id === activeConversationId ? { ...conversation, category } : conversation
    )))
  }

  function sendMessage(value = draft, category = selectedCategory) {
    const content = value.trim()
    if (!content || isTyping) return

    const conversationId = activeConversationId
    const userMessage = makeMessage('user', content)
    setConversations((current) => current.map((conversation) => {
      if (conversation.id !== conversationId) return conversation
      return {
        ...conversation,
        title: conversation.title === 'New chat' ? makeConversationTitle(content) : conversation.title,
        category,
        messages: [...conversation.messages, userMessage],
        updatedAt: Date.now(),
      }
    }))
    setDraft('')
    setPendingConversationIds((current) => new Set(current).add(conversationId))
    const timer = window.setTimeout(() => {
      const assistantMessage = makeMessage('assistant', getDemoResponse(content, category))
      setConversations((current) => current.map((conversation) => (
        conversation.id === conversationId
          ? { ...conversation, messages: [...conversation.messages, assistantMessage], updatedAt: Date.now() }
          : conversation
      )))
      setPendingConversationIds((current) => {
        const next = new Set(current)
        next.delete(conversationId)
        return next
      })
      timerRefs.current.delete(conversationId)
    }, 500)
    timerRefs.current.set(conversationId, timer)
  }

  function askQuestion(prompt) {
    setIsFaqOpen(false)
    setSelectedCategory(prompt.category)
    sendMessage(prompt.text, prompt.category)
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[var(--tv-lavender)] text-[var(--tv-navy)]">
      <header className="relative z-50 shrink-0 border-b border-[var(--tv-border)] bg-[var(--tv-offwhite)]">
        <div className="relative mx-auto flex min-h-[76px] w-full max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:flex-nowrap sm:gap-4 sm:px-7 sm:py-0 lg:px-10">
          <Brand to="/dashboard" className="assistant-brand" ariaLabel="TraceVault, back to dashboard" />
          <nav className="flex min-w-0 flex-wrap items-center justify-end gap-1.5 sm:gap-2" aria-label="Assistant navigation">
            <button
              className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-transparent text-[var(--tv-ink-68)] transition hover:border-[var(--tv-border)] hover:bg-[var(--tv-white)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
              type="button"
              ref={historyTriggerRef}
              aria-label="Previous chats"
              aria-haspopup="dialog"
              aria-expanded={isHistoryOpen}
              aria-controls="assistant-history-panel"
              title="Previous chats"
              onClick={() => setIsHistoryOpen((isOpen) => !isOpen)}
            >
              <History className="h-[18px] w-[18px]" strokeWidth={1.9} aria-hidden="true" />
            </button>
            <ThemeToggle />
            <Link className="inline-flex min-h-10 items-center gap-2 rounded-xl px-2 text-[11px] font-semibold text-[var(--tv-ink-68)] no-underline transition hover:bg-[var(--tv-ink-07)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)] sm:px-2.5 sm:text-xs" to="/dashboard" aria-label="Back to Dashboard">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Back to Dashboard</span>
              <span className="sm:hidden">Dashboard</span>
            </Link>
          </nav>

          {isHistoryOpen && (
            <aside
              className="absolute right-3 top-full z-[55] flex max-h-[min(76vh,42rem)] w-[min(92vw,24rem)] flex-col overflow-hidden rounded-b-2xl border border-t-0 border-[var(--tv-border)] bg-[var(--tv-offwhite)] shadow-[0_18px_48px_var(--tv-shadow-menu)] sm:right-7 lg:right-10"
              id="assistant-history-panel"
              ref={historyPanelRef}
              role="dialog"
              aria-labelledby="assistant-history-title"
            >
              <div className="flex items-start justify-between gap-3 border-b border-[var(--tv-border)] px-4 py-4">
                <div>
                  <h2 className="m-0 text-sm font-semibold text-[var(--tv-navy)]" id="assistant-history-title">Previous chats</h2>
                  <p className="mb-0 mt-1 text-[10px] leading-relaxed text-[var(--tv-ink-53)]">Temporary for this page session. Refreshing clears it.</p>
                </div>
                <button
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[var(--tv-ink-53)] transition hover:bg-[var(--tv-ink-07)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
                  type="button"
                  aria-label="Close previous chats"
                  onClick={() => setIsHistoryOpen(false)}
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <div className="p-3">
                <button
                  className="inline-flex min-h-10 w-full items-center gap-2 rounded-xl bg-[var(--tv-action-bg)] px-3.5 text-left text-xs font-semibold text-[var(--tv-action-fg)] transition hover:bg-[var(--tv-action-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
                  type="button"
                  onClick={startNewChat}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" /> New Chat
                </button>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-2">
                {groupedHistory.length === 0 ? (
                  <div className="grid min-h-40 place-items-center px-5 py-8 text-center">
                    <div>
                      <History className="mx-auto mb-3 h-6 w-6 text-[var(--tv-ink-38)]" aria-hidden="true" />
                      <p className="m-0 text-xs font-semibold text-[var(--tv-navy)]">No previous chats</p>
                      <p className="mb-0 mt-1.5 text-[11px] leading-relaxed text-[var(--tv-ink-53)]">Your chat titles appear here until you refresh this page.</p>
                    </div>
                  </div>
                ) : groupedHistory.map(([group, items]) => (
                  <section className="mb-3 last:mb-0" key={group} aria-label={group}>
                    <h3 className="mb-1.5 px-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--tv-ink-48)]">{group}</h3>
                    <ul className="m-0 grid list-none gap-1 p-0">
                      {items.map((conversation) => (
                        <li className="flex items-center gap-1" key={conversation.id}>
                          <button
                            className={`min-h-10 min-w-0 flex-1 truncate rounded-xl px-3 text-left text-[11px] font-medium transition hover:bg-[var(--tv-lavender)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)] ${conversation.id === activeConversationId ? 'bg-[var(--tv-accent-muted)] text-[var(--tv-navy)]' : 'text-[var(--tv-ink-68)]'}`}
                            type="button"
                            aria-current={conversation.id === activeConversationId ? 'true' : undefined}
                            onClick={() => reopenConversation(conversation)}
                          >
                            {conversation.title}
                          </button>
                          <button
                            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[var(--tv-ink-48)] transition hover:bg-[var(--tv-ink-07)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
                            type="button"
                            aria-label={`Delete conversation: ${conversation.title}`}
                            title="Delete conversation"
                            onClick={() => deleteConversation(conversation.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))}
              </div>
              <p className="m-0 border-t border-[var(--tv-border)] px-4 py-3 text-[10px] leading-relaxed text-[var(--tv-ink-48)]">Chat messages stay in React memory only and are never written to localStorage.</p>
            </aside>
          )}
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-[900px] flex-1 flex-col overflow-hidden px-4 pb-3 sm:px-7 sm:pb-4">
        <section className="shrink-0 pt-3 text-center sm:pt-5" aria-labelledby="assistant-heading">
          <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-[var(--tv-accent-muted)] px-3 py-1.5 text-[10px] font-semibold text-[var(--tv-ink-68)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--tv-success)]" aria-hidden="true" />
            Demo Mode · predefined responses
          </p>
          <p className="mb-0 mt-2 text-sm leading-relaxed text-[var(--tv-ink-68)]">Ask about digital evidence, online safety, or TraceVault.</p>
          <div className="mt-3 sm:mt-4">
            <CategoryChips selectedCategory={selectedCategory} onSelect={selectCategory} />
          </div>
          <div className="relative mx-auto mt-3 w-fit">
            <button
              className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--tv-border)] bg-[var(--tv-offwhite)] px-4 text-xs font-semibold text-[var(--tv-navy)] transition hover:bg-[var(--tv-accent-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
              type="button"
              ref={faqTriggerRef}
              aria-label="Frequently asked questions"
              aria-haspopup="dialog"
              aria-expanded={isFaqOpen}
              aria-controls="assistant-faq-popup"
              onClick={() => setIsFaqOpen((isOpen) => !isOpen)}
            >
              Frequently asked questions
              <ChevronDown className={`h-4 w-4 transition-transform ${isFaqOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            {isFaqOpen && (
              <div
                className="absolute left-1/2 top-full z-40 mt-2 w-[min(90vw,23rem)] -translate-x-1/2 rounded-2xl border border-[var(--tv-border)] bg-[var(--tv-offwhite)] p-3 text-left shadow-[0_18px_48px_var(--tv-shadow-menu)] sm:p-4"
                id="assistant-faq-popup"
                ref={faqPanelRef}
                role="dialog"
                aria-labelledby="assistant-faq-title"
              >
                <div className="mb-2 flex items-center justify-between gap-3 px-1">
                  <h2 className="m-0 text-sm font-semibold text-[var(--tv-navy)]" id="assistant-faq-title">Frequently asked questions</h2>
                  <button
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-[var(--tv-ink-53)] transition hover:bg-[var(--tv-ink-07)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
                    type="button"
                    aria-label="Close frequently asked questions"
                    onClick={() => setIsFaqOpen(false)}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <ul className="m-0 grid list-none gap-1 p-0">
                  {FAQ_QUESTIONS.map((prompt) => (
                    <li key={prompt.text}>
                      <button
                        className="min-h-10 w-full rounded-xl px-3 py-2 text-left text-[11px] leading-relaxed text-[var(--tv-ink-68)] transition hover:bg-[var(--tv-lavender)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)] disabled:cursor-wait disabled:opacity-60"
                        type="button"
                        disabled={isTyping}
                        onClick={() => askQuestion(prompt)}
                      >
                        {prompt.text}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        <section className="mx-auto flex min-h-0 w-full max-w-[760px] flex-1 flex-col" aria-label="Conversation">
          {messages.some((message) => message.role === 'user') && (
            <div className="flex shrink-0 items-center justify-between gap-3 px-1 pt-3">
              <span className="min-w-0 truncate text-[11px] font-medium text-[var(--tv-ink-53)]">
                {currentConversation.title}
              </span>
              <button
                className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg px-2 text-[10px] font-medium text-[var(--tv-ink-53)] transition hover:bg-[var(--tv-ink-07)] hover:text-[var(--tv-navy)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)]"
                type="button"
                onClick={() => deleteConversation(activeConversationId)}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear conversation
              </button>
            </div>
          )}
          <div
            ref={transcriptRef}
            className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto overscroll-contain px-1 py-4 sm:gap-6 sm:py-6"
            aria-live="polite"
            aria-label="Conversation history"
          >
            {messages.map((message) => <AssistantMessage message={message} key={message.id} />)}
            {isTyping && <DemoTypingIndicator />}
          </div>

          <div className="shrink-0 pb-1 pt-2">
            <form
              className="rounded-[1.6rem] border border-[var(--tv-border)] bg-[var(--tv-white)] p-2 shadow-[0_8px_28px_var(--tv-shadow-panel-soft)] transition focus-within:border-[var(--tv-ink-34)] focus-within:ring-4 focus-within:ring-[var(--tv-shadow-focus)] sm:p-2.5"
              onSubmit={(event) => { event.preventDefault(); sendMessage() }}
            >
              <label className="sr-only" htmlFor="assistant-message">Message the TraceVault AI Assistant</label>
              <div className="flex items-end gap-2">
                <textarea
                  className="max-h-36 min-h-[48px] flex-1 resize-none border-0 bg-transparent px-3 py-3 text-sm leading-relaxed text-[var(--tv-navy)] outline-none placeholder:text-[var(--tv-ink-38)] focus:ring-0"
                  id="assistant-message"
                  name="message"
                  rows={1}
                  placeholder="Message TraceVault..."
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      sendMessage()
                    }
                  }}
                  disabled={isTyping}
                />
                <button
                  className="mb-1 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[var(--tv-action-bg)] text-[var(--tv-action-fg)] transition hover:bg-[var(--tv-action-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--tv-focus-ring)] disabled:cursor-not-allowed disabled:opacity-45"
                  type="submit"
                  aria-label="Send message"
                  disabled={!draft.trim() || isTyping}
                >
                  <Send className="h-4 w-4" strokeWidth={1.9} aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  )
}

export default AssistantPage
