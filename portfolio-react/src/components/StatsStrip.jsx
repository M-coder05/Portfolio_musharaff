import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import portfolioData from '../data/portfolioData'
import { gsap, scheduleScrollRefresh } from '../utils/gsap'

const internshipCount = String(portfolioData.experience.length).padStart(2, '0')
const honourCount = String(portfolioData.achievements.length)
const cgpaValue = portfolioData.personal.education.cgpa.split(' ')[0]

const metrics = [
  { value: internshipCount, label: 'Internship Records Listed', star: true },
  { value: '01', label: 'Live Commercial Site in Production', star: true },
  { value: honourCount, label: 'Verified Achievements & Credentials', star: true },
  { value: cgpaValue, label: 'Anna University Engineering CGPA', star: false },
]

export default function StatsStrip() {
  const scopeRef = useRef(null)

  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const items = [...scopeRef.current.querySelectorAll('.stat-item')]
      gsap.fromTo(items, { autoAlpha: 0, y: 16 }, {
        autoAlpha: 1,
        y: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: scopeRef.current,
          start: 'top 90%',
          once: true,
        },
        onComplete: () => gsap.set(items, { clearProps: 'opacity,visibility,transform' }),
      })

      const counters = [...scopeRef.current.querySelectorAll('[data-count-target]')]
      counters.forEach((element) => {
        const value = element.dataset.countTarget
        const target = Number(value)
        const decimals = value.includes('.') ? value.split('.')[1].length : 0
        const counter = { value: 0 }

        element.textContent = decimals ? counter.value.toFixed(decimals) : '0'.padStart(value.length, '0')
        gsap.to(counter, {
          value: target,
          duration: 1.15,
          ease: 'power3.out',
          onUpdate: () => {
            const display = counter.value.toFixed(decimals)
            element.textContent = decimals ? display : display.padStart(value.length, '0')
          },
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            once: true,
          },
        })
      })
      const cancelRefresh = scheduleScrollRefresh()
      return () => {
        cancelRefresh()
        counters.forEach((element) => {
          element.textContent = element.dataset.countTarget
        })
      }
    })
    return () => media.revert()
  }, { scope: scopeRef })

  return (
    <section className="stats-strip" ref={scopeRef} aria-label="Career Ledger Metrics">
      <div className="stats-grid">
        {metrics.map((metric, index) => (
          <div className="stat-item" key={metric.label}>
            <span className="stat-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <div className="stat-number">
              <span data-count-target={metric.value}>{metric.value}</span>
              {metric.star ? <em aria-hidden="true">*</em> : null}
            </div>
            <div className="stat-label">{metric.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
