import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import portfolioData from '../data/portfolioData'
import Reveal from './Reveal'
import { animateCardBatch, gsap, refreshAfterImages } from '../utils/gsap'

export default function Toolkit() {
  const scopeRef = useRef(null)
  const animatedCardsRef = useRef(new Set())

  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      animateCardBatch(scopeRef.current, animatedCardsRef.current)
      return refreshAfterImages(scopeRef.current)
    })
    return () => media.revert()
  }, { scope: scopeRef })

  return (
    <section className="plate-section toolkit-chapter" id="toolkit" aria-labelledby="toolkitTitle" ref={scopeRef}>
      <Reveal y={16}>
        <header className="chapter-head">
          <div className="chapter-meta">
            <span className="chapter-plate">Plate No. 03</span>
            <span className="chapter-class">Technical Index</span>
            <span className="chapter-edition">MMS / Portfolio 2026</span>
          </div>
          <div className="chapter-title-row">
            <div className="chapter-title-group">
              <h2 className="chapter-title" id="toolkitTitle">Toolkit</h2>
              <p className="chapter-caption">Core languages, frameworks &amp; workflows</p>
            </div>
            <span className="chapter-index" aria-hidden="true">03</span>
          </div>
        </header>
      </Reveal>

      <div className="toolkit-index" id="toolkitContainer" role="region" aria-label="Skills by Category">
        {portfolioData.skills.map((group, groupIndex) => (
          <article
            className="toolkit-category-card"
            data-gsap-card
            data-card-id={`skill-${group.category}`}
            key={group.category}
          >
            <header className="toolkit-cat-header">
              <span className="toolkit-cat-index" aria-hidden="true">
                {String(groupIndex + 1).padStart(2, '0')}
              </span>
              <div className="toolkit-cat-heading">
                <h3 className="toolkit-cat-name">{group.category}</h3>
                <p className="toolkit-cat-lead">{group.lead}</p>
              </div>
              <span className="toolkit-cat-count">
                {String(group.items.length).padStart(2, '0')} Entries
              </span>
            </header>

            <ul className="toolkit-item-list">
              {group.items.map((item) => (
                <li className="toolkit-item" key={item.name}>
                  <span className="toolkit-skill-name">{item.name}</span>
                  <span className="toolkit-skill-detail">{item.detail}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  )
}
