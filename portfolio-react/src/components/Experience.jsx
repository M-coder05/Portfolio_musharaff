import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import portfolioData from '../data/portfolioData'
import Reveal from './Reveal'
import { animateCardBatch, gsap, refreshAfterImages } from '../utils/gsap'

const recordCount = String(portfolioData.experience.length).padStart(2, '0')

export default function Experience() {
  const scopeRef = useRef(null)
  const animatedCardsRef = useRef(new Set())

  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(scopeRef)
      const ledgerRules = q('[data-ledger-rule]')
      animateCardBatch(scopeRef.current, animatedCardsRef.current)

      gsap.fromTo(ledgerRules, {
        scaleX: 0,
        transformOrigin: 'left center',
      }, {
        scaleX: 1,
        duration: 1.2,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: '#experienceLedger',
          start: 'top 82%',
          once: true,
        },
        onComplete: () => gsap.set(ledgerRules, { clearProps: 'transform,transformOrigin' }),
      })

      return refreshAfterImages(scopeRef.current)
    })
    return () => media.revert()
  }, { scope: scopeRef })

  return (
    <section className="plate-section experience-chapter" id="experience" aria-labelledby="experienceTitle" ref={scopeRef}>
      <Reveal y={16}>
        <header className="chapter-head">
          <div className="chapter-meta">
            <span className="chapter-plate">Ledger No. 01 – {recordCount}</span>
            <span className="chapter-class">Chronological Ledger</span>
            <span className="chapter-edition">MMS / Portfolio 2026</span>
          </div>
          <div className="chapter-title-row">
            <div className="chapter-title-group">
              <h2 className="chapter-title" id="experienceTitle">Trade Record</h2>
              <p className="chapter-caption">Internships &amp; industry appointments</p>
            </div>
            <span className="chapter-index" aria-hidden="true">TR–{recordCount}</span>
          </div>
        </header>
      </Reveal>

      <div className="experience-ledger" id="experienceLedger" role="feed" aria-label="Experience timeline">
        <span className="experience-ledger-rule" data-ledger-rule aria-hidden="true" />
        {portfolioData.experience.map((experience, index) => (
          <article
            className="experience-entry"
            id={experience.id}
            data-gsap-card
            data-card-id={`experience-${experience.id}`}
            key={experience.id}
            aria-labelledby={`${experience.id}-role`}
            aria-posinset={index + 1}
            aria-setsize={portfolioData.experience.length}
          >
            <div className="experience-rail">
              <div className="experience-rail-head">
                <span className="experience-ordinal" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                <span className="experience-plate-id">{experience.plateNumber}</span>
              </div>
              <div className="experience-rail-meta">
                <span className="experience-period">{experience.period}</span>
                <span className="experience-duration">{experience.duration}</span>
                <span className="experience-location">{experience.location}</span>
                <span className="experience-type">{experience.type}</span>
              </div>
            </div>

            <div className="experience-content">
              <h3 className="experience-role" id={`${experience.id}-role`}>{experience.role}</h3>
              <p className="experience-org">
                <span aria-hidden="true">@ </span>{experience.organization}
              </p>

              <ol className="experience-highlights">
                {experience.highlights.map((highlight, highlightIndex) => (
                  <li key={highlight}>
                    <span className="experience-highlight-index" aria-hidden="true">
                      {String(highlightIndex + 1).padStart(2, '0')}
                    </span>
                    <span>{highlight}</span>
                  </li>
                ))}
              </ol>

              <div className="experience-stack">
                <span className="experience-stack-label">Stack</span>
                <ul className="experience-tags" aria-label={`${experience.organization} technologies`}>
                  {experience.technologies.map((technology) => (
                    <li className="experience-tag" key={technology}>{technology}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
