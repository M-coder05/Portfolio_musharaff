import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import portfolioData from '../data/portfolioData'
import Reveal from './Reveal'
import { animateCardBatch, gsap, refreshAfterImages } from '../utils/gsap'

const filters = [
  { id: 'all', label: 'All Records' },
  { id: 'certificates', label: 'Certificates' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'data-ai', label: 'Data / AI' },
  { id: 'awards', label: 'Awards & Ranks' },
  { id: 'events', label: 'Events & Workshops' },
]

const archiveGroups = [
  { id: 'awards', label: 'Awards & Ranks', matches: (item) => item.category === 'awards' },
  { id: 'certificates', label: 'Certificates & Credentials', matches: (item) => item.category === 'certificates' || item.categories?.includes('certificates') },
  { id: 'cloud', label: 'Cloud', matches: (item) => item.category === 'cloud' },
  { id: 'events', label: 'Events & Workshops', matches: (item) => item.category === 'events' },
]

const highlightedAchievements = portfolioData.achievements.filter(({ id }) => (
  id === 'achieve-sankalpana-cert' || id === 'event-pragyan-mldl'
))

function matchesFilter(item, filterId) {
  return item.category === filterId || item.categories?.includes(filterId)
}

export default function Achievements({ onOpenProof }) {
  const scopeRef = useRef(null)
  const animatedCardsRef = useRef(new Set())
  const [activeFilter, setActiveFilter] = useState('all')
  const records = activeFilter === 'all'
    ? portfolioData.achievements
    : portfolioData.achievements.filter((item) => matchesFilter(item, activeFilter))
  const groups = activeFilter === 'all'
    ? archiveGroups
      .map((group) => ({
        ...group,
        records: portfolioData.achievements.filter(group.matches),
      }))
      .filter((group) => group.records.length > 0)
    : [{
      id: activeFilter,
      label: filters.find((filter) => filter.id === activeFilter)?.label ?? 'Records',
      records,
    }]

  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const scope = scopeRef.current
      // Filtering often re-renders records that have already been revealed.
      // Only run the batch when the current view contains unanimated plates.
      const hasNewCards = [...scope.querySelectorAll('[data-gsap-card]')]
        .some((card) => !animatedCardsRef.current.has(card.dataset.cardId))
      if (hasNewCards) animateCardBatch(scope, animatedCardsRef.current)
      return refreshAfterImages(scope)
    })
    return () => media.revert()
  }, { scope: scopeRef, dependencies: [activeFilter], revertOnUpdate: true })

  return (
    <section className="plate-section achievements-chapter" id="achievements" aria-labelledby="achievementsTitle" ref={scopeRef}>
      <Reveal y={16}>
        <header className="chapter-head">
          <div className="chapter-meta">
            <span className="chapter-plate">Archive No. 01 – {portfolioData.achievements.length}</span>
            <span className="chapter-class">Verified Credentials</span>
            <span className="chapter-edition">MMS / Portfolio 2026</span>
          </div>
          <div className="chapter-title-row">
            <div className="chapter-title-group">
              <h2 className="chapter-title" id="achievementsTitle">Plates of Honour</h2>
              <p className="chapter-caption">
                Awards, credentials &amp; symposia ({portfolioData.achievements.length} verified records)
              </p>
            </div>
            <span className="chapter-index" aria-hidden="true">{portfolioData.achievements.length}</span>
          </div>
        </header>
      </Reveal>

      <div className="archive-highlights" role="group" aria-labelledby="archiveHighlightsTitle">
        <Reveal y={12}>
          <div className="archive-highlights-head">
            <h3 id="archiveHighlightsTitle">Selected Highlights</h3>
            <span>Award &amp; hands-on workshop</span>
          </div>
        </Reveal>
        <div className="archive-highlight-grid">
          {highlightedAchievements.map((achievement) => (
            <article className="archive-highlight" key={achievement.id}>
              <span className="archive-highlight-meta">{achievement.categoryLabel} · {achievement.date}</span>
              <h4 className="archive-highlight-title">{achievement.title}</h4>
              <p className="archive-highlight-event">{achievement.event}</p>
              <p className="archive-highlight-issuer">{achievement.issuer}</p>
            </article>
          ))}
        </div>
      </div>

      <Reveal y={12}>
        <div className="archive-filter-bar">
          <span className="archive-filter-label" aria-hidden="true">Filter /</span>
          <div className="archive-filters" role="group" aria-label="Filter credentials by category">
            {filters.map((filter) => {
              const count = filter.id === 'all'
                ? portfolioData.achievements.length
                : portfolioData.achievements.filter((item) => matchesFilter(item, filter.id)).length
              return (
                <button
                  type="button"
                  className={`filter-btn ${activeFilter === filter.id ? 'active' : ''}`}
                  data-filter={filter.id}
                  key={filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                  aria-pressed={activeFilter === filter.id}
                >
                  {filter.label} <span className="count">({count})</span>
                </button>
              )
            })}
          </div>
        </div>
      </Reveal>

      <div className="archive-groups" id="achievementsGrid">
        {groups.map((group) => (
          <section className="archive-group" key={group.id} aria-labelledby={`archive-group-${group.id}`}>
            <header className="archive-group-head">
              <h3 className="archive-group-title" id={`archive-group-${group.id}`}>{group.label}</h3>
              <span className="archive-group-count">
                {String(group.records.length).padStart(2, '0')} {group.records.length === 1 ? 'Record' : 'Records'}
              </span>
            </header>

            <div className="archive-list">
              {group.records.map((item) => {
                const recordIndex = records.indexOf(item)
                return (
                  <article
                    className="archive-record"
                    data-gsap-card
                    data-card-id={`archive-${item.id}`}
                    key={item.id}
                    tabIndex={0}
                    role="button"
                    aria-label={`Enlarge ${item.title}`}
                    onClick={(event) => onOpenProof(records, recordIndex, event.currentTarget)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onOpenProof(records, recordIndex, event.currentTarget)
                      }
                    }}
                  >
                    <span className="archive-thumb">
                      <img
                        src={item.image}
                        alt={item.alt}
                        width={item.width}
                        height={item.height}
                        loading="lazy"
                        decoding="async"
                      />
                      {item.plateNumber && (
                        <span className="archive-thumb-index" aria-hidden="true">{item.plateNumber}</span>
                      )}
                    </span>

                    <span className="archive-record-body">
                      <span className="archive-record-meta">
                        {item.plateNumber && <span className="archive-plate">{item.plateNumber}</span>}
                        <span className="archive-type">{item.categoryLabel}</span>
                        {item.date && <span className="archive-date">{item.date}</span>}
                      </span>
                      <span className="archive-title">{item.title}</span>
                      {item.event && <span className="archive-event">{item.event}</span>}
                      <span className="archive-issuer">{item.issuer}</span>
                    </span>

                    <span className="archive-expand" aria-hidden="true">↗</span>
                  </article>
                )
              })}
            </div>
          </section>
        ))}
      </div>
    </section>
  )
}
