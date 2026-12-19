import { Fragment, useRef } from 'react'
import { useGSAP } from '@gsap/react'
import portfolioData from '../data/portfolioData'
import { buildWhatsAppLink } from '../utils/whatsapp'
import { gsap, refreshAfterImages, ScrollTrigger } from '../utils/gsap'

const { personal, projects } = portfolioData
const featuredProjectLinks = [
  ...projects
    .filter((project) => project.featured && project.liveUrl)
    .map((project) => ({ title: project.title, url: project.liveUrl })),
  { title: 'My Portfolio', url: personal.portfolio },
]
const nameWords = personal.name.split(' ')

export default function Hero({ introFinished }) {
  const scopeRef = useRef(null)

  useGSAP(() => {
    if (!introFinished) return undefined

    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const words = [...scopeRef.current.querySelectorAll('[data-hero-word]')]
      const items = [...scopeRef.current.querySelectorAll('[data-hero-entrance]')]
      const timeline = gsap.timeline({
        defaults: { ease: 'power3.out', force3D: true },
        onComplete: () => {
          gsap.set([...words, ...items], {
            clearProps: 'opacity,visibility,transform,will-change',
          })
          ScrollTrigger.refresh()
        },
      })

      timeline
        .fromTo(words, {
          autoAlpha: 0,
          yPercent: 60,
          rotate: 2,
        }, {
          autoAlpha: 1,
          yPercent: 0,
          rotate: 0,
          duration: 0.74,
          stagger: 0.08,
        })
        .fromTo(items, {
          autoAlpha: 0,
          y: 22,
        }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.08,
        }, '-=0.46')

      return refreshAfterImages(scopeRef.current)
    })
    return () => media.revert()
  }, { scope: scopeRef, dependencies: [introFinished], revertOnUpdate: true })

  const specRows = [
    ['Candidate', personal.name],
    ['Discipline', "B.E. Computer Science & Eng. ('27)"],
    ['Station', personal.location],
    ['Institution', personal.education.institution],
    ['Academic Mark', `CGPA ${personal.education.cgpa}`],
  ]

  return (
    <section className="plate-section hero-section" id="hero" aria-labelledby="heroName" ref={scopeRef}>
      <div className="hero-topline" data-hero-entrance>
        <span className="hero-plate">PLATE NO. 01 / FRONT MATTER</span>
        <span className="hero-doc">DOC ID: MMS-BE-2027-PROOF</span>
        <span className="hero-edition">EDITION 2026 • REVISED OCTOBER</span>
      </div>

      <div className="hero-grid">
        <div className="hero-editorial">
          <p className="hero-kicker" data-hero-entrance>
            <span className="hero-kicker-dot" aria-hidden="true" />
            <span>TECHNICAL PRESS PROOF</span>
            <span aria-hidden="true">/</span>
            <span>UNDERGRADUATE FOLIO</span>
          </p>

          <h1 className="hero-headline" id="heroName" aria-label={personal.name}>
            {nameWords.map((word, index) => (
              <Fragment key={`${word}-${index}`}>
                <span
                  className={`hero-word ${index === nameWords.length - 1 ? 'hero-word-accent' : ''}`}
                  data-hero-word
                  aria-hidden="true"
                >
                  {word}
                </span>
                {index < nameWords.length - 1 ? ' ' : null}
              </Fragment>
            ))}
          </h1>

          <div className="hero-role-row" data-hero-entrance>
            <p className="hero-role">{personal.title}</p>
            <p className="hero-location">{personal.location}</p>
          </div>

          <p className="hero-statement" data-hero-entrance>{personal.focus}</p>

          <div className="hero-availability-bar" id="heroAvailability" data-hero-entrance>
            <span className="pulse-led" aria-hidden="true" />
            <span>{personal.availability}</span>
          </div>

          <div className="hero-actions">
            <a href="#proofs" className="hero-btn hero-btn-lime" data-hero-entrance>
              View Projects <span aria-hidden="true">↓</span>
            </a>
            <a href="#contact" className="hero-btn hero-btn-paper" data-hero-entrance>
              Contact Me <span aria-hidden="true">↓</span>
            </a>
            <a
              href={personal.resumePath}
              className="hero-btn hero-btn-ghost"
              data-hero-entrance
              download
            >
              {personal.resumeLabel} <span aria-hidden="true">↓</span>
            </a>
            <a
              href={buildWhatsAppLink(personal.whatsapp)}
              className="hero-whatsapp-link"
              data-hero-entrance
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp Chat <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>

        <aside className="hero-stamp-col" aria-label="Candidate specifications">
          <div className="hero-file-head" data-hero-entrance>
            <span>CANDIDATE FILE / 01</span>
            <span aria-hidden="true">MMS • TIRUCHIRAPPALLI</span>
          </div>

          <figure className="hero-portrait-frame" data-hero-entrance>
            <img
              src={personal.avatar}
              alt="Mohammed Musharaff S — professional portrait"
              width="1114"
              height="1412"
              className="hero-portrait-img"
              loading="eager"
              decoding="async"
              fetchPriority="high"
            />
            <figcaption className="portrait-caption-bar">
              <span>FIG. 00 / SUBJECT PORTRAIT</span>
              <span className="portrait-coordinates">MMS • TIRUCHIRAPPALLI</span>
            </figcaption>
          </figure>

          <table className="stamp-spec-table" id="heroSpecTable" data-hero-entrance aria-label="Candidate specifications">
            <tbody>
              {specRows.map(([label, value]) => (
                <tr key={label}>
                  <td className="spec-key">{label}</td>
                  <td className="spec-val">{value}</td>
                </tr>
              ))}
              <tr>
                <td className="spec-key">Featured Project</td>
                <td className="spec-val">
                  <span className="spec-link-list">
                    {featuredProjectLinks.map((link) => (
                      <a
                        key={link.url}
                        className="spec-project-link"
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {link.title} <span aria-hidden="true">↗</span>
                      </a>
                    ))}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </aside>
      </div>
    </section>
  )
}
