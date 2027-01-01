import { useEffect, useRef, useState } from 'react'
import useClock from '../hooks/useClock'
import portfolioData from '../data/portfolioData'

const navigation = [
  ['about', '02', 'About'],
  ['toolkit', '03', 'Toolkit'],
  ['proofs', '04', 'Projects'],
  ['experience', '05', 'Experience'],
  ['achievements', '06', 'Achievements'],
  ['contact', '07', 'Contact'],
]

export default function Header() {
  const time = useClock()
  const [clockCity, clockTime = ''] = time.split('•').map((part) => part.trim())
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const isMenuOpenRef = useRef(false)
  const [isCompact, setIsCompact] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const progressRef = useRef(null)
  const menuToggleRef = useRef(null)
  const navRef = useRef(null)

  function updateMenuOpen(nextOpen) {
    isMenuOpenRef.current = nextOpen
    setIsMenuOpen(nextOpen)
  }

  useEffect(() => {
    function updateScrollState() {
      setIsCompact(window.scrollY > 24)
      const max = document.documentElement.scrollHeight - window.innerHeight
      const progress = max > 0 ? window.scrollY / max : 0
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${Math.min(1, Math.max(0, progress))})`
      }
    }

    let frame = 0
    function handleScroll() {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        updateScrollState()
      })
    }

    updateScrollState()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  useEffect(() => {
    const sections = navigation
      .map(([id]) => document.getElementById(id))
      .filter(Boolean)

    const observer = new IntersectionObserver((entries) => {
      const currentSection = entries
        .filter((entry) => entry.isIntersecting)
        .sort((first, second) => second.intersectionRatio - first.intersectionRatio)[0]
      if (currentSection) setActiveSection(currentSection.target.id)
    }, { rootMargin: '-18% 0px -68% 0px', threshold: [0, 0.1, 0.25, 0.5] })

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!isMenuOpen) return undefined
    const focusTimer = window.setTimeout(() => {
      navRef.current?.querySelector('.site-nav-link')?.focus()
    }, 50)
    return () => window.clearTimeout(focusTimer)
  }, [isMenuOpen])

  useEffect(() => {
    function closeOnEscape(event) {
      if (event.key !== 'Escape' || !isMenuOpenRef.current) return
      updateMenuOpen(false)
      menuToggleRef.current?.focus()
    }

    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  return (
    <header
      className={`site-header ${isCompact ? 'is-compact' : ''} ${isMenuOpen ? 'menu-open' : ''}`}
      role="banner"
    >
      <div className="site-header-bar">
        <a
          className="site-brand"
          href="#hero"
          aria-label={`${portfolioData.personal.name} — back to top`}
        >
          <span className="site-brand-mark" aria-hidden="true">MM</span>
          <span className="site-brand-text">
            <span className="site-brand-name">{portfolioData.personal.name}</span>
            <span className="site-brand-short" aria-hidden="true">MMS</span>
            <span className="site-brand-role">{portfolioData.personal.title}</span>
          </span>
        </a>

        <nav className="site-nav" id="folioNavigation" aria-label="Folio sections" ref={navRef}>
          {navigation.map(([id, index, label]) => (
            <a
              href={`#${id}`}
              className={`site-nav-link ${activeSection === id ? 'is-active' : ''}`}
              aria-current={activeSection === id ? 'location' : undefined}
              key={id}
              onClick={() => updateMenuOpen(false)}
            >
              <span className="site-nav-index" aria-hidden="true">{index}</span>
              <span>{label}</span>
            </a>
          ))}
          <a
            href={portfolioData.personal.resumePath}
            className="site-nav-resume"
            download
            onClick={() => updateMenuOpen(false)}
          >
            {portfolioData.personal.resumeLabel} ↓
          </a>
        </nav>

        <p className="site-status">
          <span className="site-status-dot" aria-hidden="true" />
          <span className="site-status-city">{clockCity} •</span>
          <span id="liveStationTime" aria-live="polite">{clockTime}</span>
        </p>

        <div className="site-header-actions">
          <a
            href={portfolioData.personal.resumePath}
            className="site-resume"
            download
          >
            {portfolioData.personal.resumeLabel} ↓
          </a>
          <button
            type="button"
            className="site-menu-toggle"
            ref={menuToggleRef}
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-controls="folioNavigation"
            aria-expanded={isMenuOpen}
            onClick={() => updateMenuOpen(!isMenuOpenRef.current)}
          >
            <span className="site-menu-lines" aria-hidden="true" />
          </button>
        </div>
      </div>
      <span className="site-progress" ref={progressRef} aria-hidden="true" />
    </header>
  )
}
