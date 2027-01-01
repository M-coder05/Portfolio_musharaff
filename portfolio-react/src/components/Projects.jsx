import { useEffect, useMemo, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import portfolioData from '../data/portfolioData'
import Reveal from './Reveal'
import { animateCardBatch, gsap, refreshAfterImages, scheduleScrollRefresh } from '../utils/gsap'

function ProjectGallery({ project }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const lightboxRef = useRef(null)
  const mainImageButtonRef = useRef(null)
  const gallery = project.gallery ?? []
  const activeImage = gallery[activeIndex]

  if (!activeImage) {
    return (
      <div className="project-gallery-box">
        <div
          className="gallery-main-frame"
          role="img"
          aria-label="Planning stage — no screenshots yet"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            aspectRatio: '16 / 10',
            padding: '1.5rem',
            cursor: 'default',
          }}
        >
          <span className="gallery-caption-bar" style={{ border: '1px solid var(--rule)' }}>
            Planning stage — no screenshots yet
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="project-gallery-box">
      <button
        type="button"
        className="gallery-main-frame"
        ref={mainImageButtonRef}
        id={`mainFrame-${project.id}`}
        aria-label={`View full-size image: ${activeImage.caption}`}
        onClick={() => lightboxRef.current?.showModal()}
      >
        <img
          key={activeImage.src}
          id={`heroImg-${project.id}`}
          src={activeImage.src}
          alt={activeImage.caption}
          width={activeImage.width}
          height={activeImage.height}
          loading="lazy"
          decoding="async"
        />
        <span className="gallery-caption-bar">
          <span className="gallery-caption-text" id={`heroCaption-${project.id}`}>{activeImage.caption}</span>
          <span className="gallery-fig-index">
            FIG. {String(activeIndex + 1).padStart(2, '0')}
          </span>
        </span>
      </button>
      <div className="gallery-thumbs-row" role="group" aria-label={`Thumbnails for ${project.title}`}>
        {gallery.map((image, index) => (
          <button
            type="button"
            className={`gallery-thumb-btn ${index === activeIndex ? 'active' : ''}`}
            key={image.src}
            onClick={() => setActiveIndex(index)}
            aria-label={`View figure ${index + 1} of ${project.title}`}
            aria-pressed={index === activeIndex}
          >
            <img
              src={image.src}
              alt={image.caption}
              width={image.width}
              height={image.height}
              loading="lazy"
              decoding="async"
            />
            <span className="gallery-thumb-index" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
          </button>
        ))}
      </div>
      <dialog
        className="project-image-dialog"
        ref={lightboxRef}
        aria-labelledby={`project-image-title-${project.id}`}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            lightboxRef.current?.close()
          }
        }}
        onClose={() => mainImageButtonRef.current?.focus()}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        <div className="project-image-dialog-header">
          <h3 id={`project-image-title-${project.id}`}>{project.title}</h3>
          <button
            type="button"
            className="lightbox-close-btn"
            aria-label="Close full-size image"
            onClick={() => lightboxRef.current?.close()}
          >
            [ CLOSE ]
          </button>
        </div>
        <figure className="project-image-dialog-figure">
          <img
            key={activeImage.src}
            src={activeImage.src}
            alt={activeImage.caption}
            width={activeImage.width}
            height={activeImage.height}
            loading="lazy"
            decoding="async"
          />
          <figcaption>{activeImage.caption}</figcaption>
        </figure>
      </dialog>
    </div>
  )
}

function ProjectPlate({ project, index }) {
  const isPending = project.status === 'IN DEVELOPMENT' || project.status === 'PLANNED'
  const gallery = <ProjectGallery project={project} />
  const ledger = (
    <div className="project-ledger-box">
      <div className="project-title-block">
        <h3 className="project-heading">{project.title}</h3>
        <p className="project-descriptor">{project.descriptor}</p>
      </div>
      <div className="project-prose">
        <div className="project-prose-item">
          <span className="project-prose-label">01 / Challenge</span>
          <p>{project.writeup.problem}</p>
        </div>
        <div className="project-prose-item">
          <span className="project-prose-label">02 / Solution</span>
          <p>{project.writeup.solution}</p>
        </div>
        <div className="project-prose-item">
          <span className="project-prose-label">03 / Implementation</span>
          <p>{project.writeup.architecture}</p>
        </div>
      </div>
      <div className="project-spec-strip">
        {project.specs.map((spec, specIndex) => (
          <div className="spec-line" key={spec.label}>
            <span className="spec-index" aria-hidden="true">{String(specIndex + 1).padStart(2, '0')}</span>
            <span className="label">{spec.label}</span>
            <span className="val">{spec.value}</span>
          </div>
        ))}
      </div>
      <div className="project-stack">
        <div className="project-stack-head">
          <span>Technical Stack</span>
          <span aria-hidden="true">{String(project.meta.stack.length).padStart(2, '0')} Entries</span>
        </div>
        <div className="project-stack-tags">
          {project.meta.stack.map((technology) => <span className="stack-tag" key={technology}>{technology}</span>)}
        </div>
      </div>
      <details className="case-study" onToggle={() => scheduleScrollRefresh()}>
        <summary>{portfolioData.caseStudyCopy.summary}</summary>
        <div className="case-study-content">
          <dl>
            <div><dt>{portfolioData.caseStudyCopy.labels.problem}</dt><dd>{project.writeup.problem}</dd></div>
            <div><dt>{portfolioData.caseStudyCopy.labels.role}</dt><dd>{project.caseStudy.role}</dd></div>
            <div><dt>{portfolioData.caseStudyCopy.labels.stack}</dt><dd>{project.meta.stack.join(', ')}</dd></div>
            <div><dt>{portfolioData.caseStudyCopy.labels.built}</dt><dd>{project.caseStudy.whatBuilt}</dd></div>
            {project.caseStudy.whatLearned && (
              <div><dt>{portfolioData.caseStudyCopy.labels.learned}</dt><dd>{project.caseStudy.whatLearned}</dd></div>
            )}
          </dl>
          {(project.liveUrl || project.githubUrl) && (
            <div className="case-study-links">
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="press-btn press-btn-solid" aria-label={`Live demo for ${project.title} (opens in a new tab)`}>{portfolioData.caseStudyCopy.liveLink}</a>
              )}
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="press-btn press-btn-outline" aria-label={`GitHub source for ${project.title} (opens in a new tab)`}>{portfolioData.caseStudyCopy.githubLink}</a>
              )}
            </div>
          )}
        </div>
      </details>
      {(project.liveUrl || project.githubUrl) && (
        <div className="project-link-actions">
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="press-btn press-btn-solid" aria-label={`Live demo for ${project.title} (opens in a new tab)`}>
              <span>Live Demo</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
          {project.githubUrl && (
            <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="press-btn press-btn-outline" aria-label={`GitHub source for ${project.title} (opens in a new tab)`}>
              <span>GitHub</span>
              <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
      )}
    </div>
  )

  return (
    <article
      className={`project-proof-plate${project.featured ? ' project-proof-plate--featured' : ''}`}
      data-gsap-card
      data-card-id={`project-${project.id}`}
      id={project.id}
    >
      <header className="project-plate-header">
        <span className="project-plate-stamp">
          <span className="project-plate-ordinal" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <span>{project.plateNumber}</span>
        </span>
        <span className={`project-live-indicator ${isPending ? 'is-pending' : 'is-live'}`}>
          <span className="pulse-led" aria-hidden="true" /> {project.status}
        </span>
      </header>
      <div className={index % 2 === 0 ? 'project-layout-a' : 'project-layout-b'}>
        {index % 2 === 0 ? <>{gallery}{ledger}</> : <>{ledger}{gallery}</>}
      </div>
    </article>
  )
}

export default function Projects() {
  const scopeRef = useRef(null)
  const animatedCardsRef = useRef(new Set())
  const [activeFilter, setActiveFilter] = useState('All')
  const [gridVisible, setGridVisible] = useState(true)
  const filterTimerRef = useRef(null)
  const filters = portfolioData.projectFilterOptions
  const filteredProjects = useMemo(
    () => [...portfolioData.projects]
      .sort((first, second) => Number(Boolean(second.featured)) - Number(Boolean(first.featured)))
      .filter((project) => activeFilter === 'All' || project.tags.includes(activeFilter)),
    [activeFilter]
  )

  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const cards = [...scopeRef.current.querySelectorAll('[data-gsap-card]')]
      const hasUnanimatedCard = cards.some((card) => !animatedCardsRef.current.has(card.dataset.cardId))
      if (hasUnanimatedCard) animateCardBatch(scopeRef.current, animatedCardsRef.current)
      return refreshAfterImages(scopeRef.current)
    })
    return () => media.revert()
  }, { scope: scopeRef, dependencies: [activeFilter], revertOnUpdate: true })

  function selectFilter(filter) {
    if (filter === activeFilter) return
    setGridVisible(false)
    window.clearTimeout(filterTimerRef.current)
    filterTimerRef.current = window.setTimeout(() => {
      setActiveFilter(filter)
      setGridVisible(true)
    }, 250)
  }

  useEffect(() => {
    if (!gridVisible) return undefined
    return scheduleScrollRefresh()
  }, [gridVisible])

  useEffect(() => () => window.clearTimeout(filterTimerRef.current), [])

  return (
    <section className="plate-section projects-chapter" id="proofs" aria-labelledby="proofsTitle" ref={scopeRef}>
      <Reveal y={16}>
        <header className="chapter-head">
          <div className="chapter-meta">
            <span className="chapter-plate">Plate No. 04 – 07</span>
            <span className="chapter-class">Production Work</span>
            <span className="chapter-edition">MMS / Portfolio 2026</span>
          </div>
          <div className="chapter-title-row">
            <div className="chapter-title-group">
              <h2 className="chapter-title" id="proofsTitle">Projects</h2>
              <p className="chapter-caption">Commercial &amp; full-stack apps</p>
            </div>
            <span className="chapter-index" aria-hidden="true">04–07</span>
          </div>
        </header>
      </Reveal>

      <Reveal y={12}>
        <div className="project-filter-bar">
          <span className="project-filter-label" aria-hidden="true">Index /</span>
          <div className="project-filters" role="group" aria-label={portfolioData.projectFilterLabel}>
            {filters.map((filter) => (
              <button type="button" key={filter} className={`filter-btn ${activeFilter === filter ? 'active' : ''}`}
                aria-pressed={activeFilter === filter} onClick={() => selectFilter(filter)}>
                {filter}
              </button>
            ))}
          </div>
        </div>
      </Reveal>

      <div className={`projects-container project-filter-grid ${gridVisible ? 'filter-visible' : ''}`} id="projectsContainer">
        {filteredProjects.map((project, index) => (
          <ProjectPlate project={project} index={index} key={project.id} />
        ))}
        {filteredProjects.length === 0 && <p className="filter-empty" role="status">
          {portfolioData.projectFilterEmpty.replace('{category}', activeFilter)}
        </p>}
      </div>
    </section>
  )
}
