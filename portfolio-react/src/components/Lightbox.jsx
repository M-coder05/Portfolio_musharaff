import { useCallback, useEffect, useRef, useState } from 'react'

export default function Lightbox({ records, index, isOpen, onClose, onChange, returnFocus }) {
  const overlayRef = useRef(null)
  const closeButtonRef = useRef(null)
  const stageRef = useRef(null)
  const currentIndexRef = useRef(index)
  const pendingStageFocusRef = useRef(false)
  const touchStartRef = useRef(null)
  const [slideDirection, setSlideDirection] = useState('next')
  const item = index === null ? null : records[index]

  const navigateTo = useCallback((nextIndex) => {
    if (nextIndex < 0 || nextIndex >= records.length) return
    pendingStageFocusRef.current = stageRef.current?.contains(document.activeElement) ?? false
    setSlideDirection(nextIndex > currentIndexRef.current ? 'next' : 'previous')
    currentIndexRef.current = nextIndex
    onChange(nextIndex)
  }, [onChange, records.length])

  useEffect(() => {
    currentIndexRef.current = index
    if (pendingStageFocusRef.current) {
      pendingStageFocusRef.current = false
      stageRef.current?.focus()
    }
  }, [index])

  useEffect(() => {
    if (!isOpen) return undefined

    const pageShell = document.querySelector('.sheet-wrapper')
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    pageShell?.setAttribute('inert', '')
    closeButtonRef.current?.focus()

    return () => {
      pageShell?.removeAttribute('inert')
      document.body.style.overflow = previousOverflow
      returnFocus?.focus()
    }
  }, [isOpen, returnFocus])

  useEffect(() => {
    if (!isOpen) return undefined

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        if (currentIndexRef.current < records.length - 1) {
          navigateTo(currentIndexRef.current + 1)
        }
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        if (currentIndexRef.current > 0) navigateTo(currentIndexRef.current - 1)
      } else if (event.key === 'Tab') {
        const focusable = Array.from(
          overlayRef.current.querySelectorAll(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        )
        if (focusable.length === 0) return

        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        } else if (!overlayRef.current.contains(document.activeElement)) {
          event.preventDefault()
          first.focus()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, navigateTo, onClose, records.length])

  if (!item) return null

  return (
    <div
      className={`lightbox-overlay ${isOpen ? 'active' : ''}`}
      id="lightboxOverlay"
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lightboxTitle"
      aria-describedby="lightboxCounter"
      aria-hidden={!isOpen}
      inert={!isOpen}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      {item && (
        <div className="lightbox-dialog" role="document">
          <div className="lightbox-topbar">
            <span className="lightbox-counter" id="lightboxCounter">
              PROOF {index + 1} OF {records.length}
            </span>
            <button
              type="button"
              className="lightbox-close-btn"
              id="lightboxClose"
              ref={closeButtonRef}
              onClick={onClose}
              aria-label="Close dialog (Esc)"
            >
              [ CLOSE ESC ]
            </button>
          </div>
          <p className="lightbox-sr-only" role="status" aria-live="polite" aria-atomic="true">
            Proof {index + 1} of {records.length}: {item.title}
          </p>
          <div
            className={`lightbox-stage lightbox-stage-${slideDirection}`}
            key={item.id}
            ref={stageRef}
            role="region"
            aria-label="Proof details"
            tabIndex={0}
            onTouchStart={(event) => {
              touchStartRef.current = event.changedTouches[0].clientX
            }}
            onTouchEnd={(event) => {
              if (touchStartRef.current === null) return
              const distance = event.changedTouches[0].clientX - touchStartRef.current
              if (Math.abs(distance) > 48) {
                if (distance < 0 && index < records.length - 1) navigateTo(index + 1)
                if (distance > 0 && index > 0) navigateTo(index - 1)
              }
              touchStartRef.current = null
            }}
          >
            <div className="lightbox-image-wrap">
              <img src={item.image} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" />
            </div>
            <div className="lightbox-info-wrap">
              <div className="lightbox-plate-stamp" id="lightboxPlate">{item.plateNumber} / {item.categoryLabel}</div>
              <h3 className="lightbox-title" id="lightboxTitle">{item.title}</h3>
              <table className="lightbox-detail-table">
                <caption className="lightbox-sr-only">Certificate details</caption>
                <tbody>
                  {item.issuer && <tr><th scope="row" className="lbl">ISSUER</th><td className="val" id="lightboxIssuer">{item.issuer}</td></tr>}
                  {item.date && <tr><th scope="row" className="lbl">DATE</th><td className="val" id="lightboxDate">{item.date}</td></tr>}
                  {item.event && <tr><th scope="row" className="lbl">EVENT</th><td className="val" id="lightboxEvent">{item.event}</td></tr>}
                  {item.link && <tr><th scope="row" className="lbl">VERIFY</th><td className="val"><a href={item.link} target="_blank" rel="noopener noreferrer">View credential</a></td></tr>}
                </tbody>
              </table>
              {item.highlight && <div className="lightbox-highlight" id="lightboxHighlight">{item.highlight}</div>}
            </div>
          </div>
          <div className="lightbox-nav-footer">
            <button
              type="button"
              className="lightbox-nav-btn"
              id="lightboxPrev"
              aria-label="Previous Proof (Left Arrow)"
              disabled={index === 0}
              onClick={() => navigateTo(index - 1)}
            >
              &larr; PREVIOUS PROOF
            </button>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--ink-tertiary)' }}>
              USE ARROW KEYS OR SWIPE
            </span>
            <button
              type="button"
              className="lightbox-nav-btn"
              id="lightboxNext"
              aria-label="Next Proof (Right Arrow)"
              disabled={index === records.length - 1}
              onClick={() => navigateTo(index + 1)}
            >
              NEXT PROOF &rarr;
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
