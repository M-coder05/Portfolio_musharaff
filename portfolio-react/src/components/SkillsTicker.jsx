import { useState } from 'react'
import portfolioData from '../data/portfolioData'

const { label, pauseLabel, items, closing } = portfolioData.ticker
const entries = [...items, closing]

function TickerList({ duplicate = false }) {
  return (
    <ul className="ticker-list" aria-hidden={duplicate || undefined}>
      {entries.map((entry) => <li key={entry} data-item={entry}>{entry}</li>)}
    </ul>
  )
}

export default function SkillsTicker() {
  const [paused, setPaused] = useState(false)

  return (
    <section className={`skills-ticker${paused ? ' is-paused' : ''}`} aria-label={label}>
      <button
        type="button"
        className="ticker-toggle"
        aria-label={pauseLabel}
        aria-pressed={paused}
        onClick={() => setPaused((current) => !current)}
      >
        <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
      </button>
      <div className="ticker-viewport">
        <div className="ticker-track">
          <TickerList />
          <TickerList duplicate />
        </div>
      </div>
    </section>
  )
}
