import portfolioData from '../data/portfolioData'
import { SHORTCUTS_OPEN_EVENT } from './KeyboardShortcuts'
import Reveal from './Reveal'

const currentYear = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="site-colophon" role="contentinfo">
      <Reveal selector=".colophon-identity, .colophon-return, .colophon-legal" stagger={0.06} y={12}>
        <div className="colophon-grid">
          <div className="colophon-identity">
            <p className="colophon-kicker">
              <span className="colophon-mark" aria-hidden="true">✳</span>
              End of folio / Colophon
            </p>
            <p className="colophon-wordmark">{portfolioData.personal.name}</p>
            <p className="colophon-role">
              {portfolioData.personal.title} — {portfolioData.personal.location}
            </p>
          </div>
          <div className="colophon-return">
            <a href="#hero" className="back-to-top-btn" aria-label="Return to top of page">
              <span>TOP OF FOLIO</span>
              <span className="back-to-top-arrow" aria-hidden="true">↑</span>
            </a>
          </div>
        </div>

        <div className="colophon-legal">
          <p className="colophon-note">
            © <span id="currentYear">{currentYear}</span> {portfolioData.personal.name}. Set in <em>Newsreader</em>, <em>Plus Jakarta Sans</em>, and <em>JetBrains Mono</em>.
          </p>
          <p className="colophon-specs">
            An archival editorial press proof, rendered as a static frontend.
          </p>
        </div>
      </Reveal>
      <button
        type="button"
        className="colophon-shortcuts-btn"
        onClick={() => window.dispatchEvent(new CustomEvent(SHORTCUTS_OPEN_EVENT))}
        aria-keyshortcuts="?"
        aria-haspopup="dialog"
      >
        Shortcuts (?)
      </button>
    </footer>
  )
}
