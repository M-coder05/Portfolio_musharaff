import { useCallback, useEffect, useRef, useState } from 'react'
import portfolioData from '../data/portfolioData'

export const SHORTCUTS_OPEN_EVENT = 'portfolio:open-shortcuts'

const FOCUSABLE_SELECTOR = 'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function isEditable(target) {
  return target instanceof HTMLElement
    && (target.isContentEditable || target.matches('input, textarea, select, [role="textbox"]'))
}

function hasOpenModal() {
  return Boolean(
    document.querySelector('.lightbox-overlay.active')
      || document.querySelector('dialog[open]')
      || document.querySelector('.loading-intro')
      || document.querySelector('[role="dialog"][aria-modal="true"]:not([inert])'),
  )
}

// Accepts Shift+/ even when a non-US layout keeps event.key as "/", and
// AltGr layouts that report "?" together with ctrlKey/altKey modifiers.
function isQuestionMark(event) {
  if (event.key === '?') return true
  if (event.key === '/' && event.shiftKey) return true
  return event.code === 'Slash' && event.shiftKey
}

function canReceiveFocus(element) {
  return element instanceof HTMLElement
    && element !== document.body
    && element !== document.documentElement
    && element.isConnected
    && !element.closest('[inert]')
    && element.getClientRects().length > 0
}

function firstFocusable(container) {
  return container ? container.querySelector(FOCUSABLE_SELECTOR) : null
}

export default function KeyboardShortcuts() {
  const [open, setOpen] = useState(false)
  const openRef = useRef(false)
  const pendingRef = useRef(false)
  const timerRef = useRef(null)
  const dialogRef = useRef(null)
  const previousFocusRef = useRef(null)

  const resetChord = useCallback(() => {
    pendingRef.current = false
    window.clearTimeout(timerRef.current)
    timerRef.current = null
  }, [])

  const changeOpen = useCallback((nextOpen) => {
    openRef.current = nextOpen
    setOpen(nextOpen)
  }, [])

  const openDialog = useCallback(() => {
    if (openRef.current || hasOpenModal()) return
    resetChord()

    const previous = document.activeElement
    const menuWasOpen = Boolean(document.querySelector('.site-header.menu-open'))
    if (menuWasOpen) {
      // Close the mobile menu first so it cannot remain as a hidden open layer.
      document.querySelector('.site-menu-toggle')?.click()
    }
    previousFocusRef.current = menuWasOpen || !canReceiveFocus(previous)
      ? document.querySelector('.site-menu-toggle')
      : previous

    changeOpen(true)
  }, [changeOpen, resetChord])

  useEffect(() => {
    function onKeyDown(event) {
      if (event.defaultPrevented) return

      if (openRef.current) {
        if (event.key === 'Escape') {
          event.preventDefault()
          changeOpen(false)
          return
        }
        if (event.key === 'Tab') {
          const items = dialogRef.current
            ? [...dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR)].filter(canReceiveFocus)
            : []
          if (!items.length) return

          const first = items[0]
          const last = items[items.length - 1]
          const active = document.activeElement
          const isInside = dialogRef.current?.contains(active)
          if (event.shiftKey && (active === first || !isInside)) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && (active === last || !isInside)) {
            event.preventDefault()
            first.focus()
          }
        }
        return
      }

      const question = isQuestionMark(event)

      // AltGr reports "?" as ctrlKey + altKey, so the question mark must be
      // allowed through the modifier guard for those layouts to work.
      if (event.metaKey) return
      if ((event.ctrlKey || event.altKey) && !question) return

      if (hasOpenModal()) {
        resetChord()
        return
      }
      if (isEditable(event.target)) {
        resetChord()
        return
      }

      if (question) {
        event.preventDefault()
        openDialog()
        return
      }

      const key = event.key.toLowerCase()
      if (pendingRef.current) {
        pendingRef.current = false
        window.clearTimeout(timerRef.current)
        timerRef.current = null
        const shortcut = portfolioData.shortcuts.find((item) => item.key.endsWith(key.toUpperCase()))
        if (shortcut && shortcut.destination !== 'help') {
          document.getElementById(shortcut.destination)?.scrollIntoView({
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
            block: 'start'
          })
        }
        return
      }
      if (key === 'g') {
        pendingRef.current = true
        timerRef.current = window.setTimeout(() => { pendingRef.current = false }, 900)
      }
    }

    function onOpenRequest() {
      openDialog()
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener(SHORTCUTS_OPEN_EVENT, onOpenRequest)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener(SHORTCUTS_OPEN_EVENT, onOpenRequest)
      window.clearTimeout(timerRef.current)
    }
  }, [changeOpen, openDialog, resetChord])

  useEffect(() => {
    if (!open) return undefined

    const pageShell = document.querySelector('.sheet-wrapper')
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    pageShell?.setAttribute('inert', '')

    firstFocusable(dialogRef.current)?.focus()

    return () => {
      pageShell?.removeAttribute('inert')
      document.body.style.overflow = previousOverflow

      const previous = previousFocusRef.current
      previousFocusRef.current = null
      const fallback = [document.querySelector('.site-menu-toggle'), document.querySelector('.site-brand')]
        .find(canReceiveFocus)
      const target = canReceiveFocus(previous) ? previous : fallback
      target?.focus()
    }
  }, [open])

  if (!open) return null
  return (
    <div className="shortcuts-backdrop" onMouseDown={(event) => {
      if (event.target !== event.currentTarget) return
      event.preventDefault()
      changeOpen(false)
    }}>
      <section
        className="shortcuts-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-title"
        ref={dialogRef}
      >
        <button type="button" className="shortcuts-close" onClick={() => changeOpen(false)} aria-label={portfolioData.shortcutsCopy.close}>×</button>
        <p className="plate-marker-class">{portfolioData.shortcutsCopy.heading}</p>
        <h2 id="shortcuts-title">{portfolioData.shortcutsCopy.title}</h2>
        <dl>
          {portfolioData.shortcuts.map(({ key, label }) => (
            <div key={key}><dt>{key}</dt><dd>{label}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  )
}
