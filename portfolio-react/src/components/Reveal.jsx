import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap, refreshAfterImages } from '../utils/gsap'

/**
 * Scroll-triggered editorial reveal.
 *
 * By default it animates its first child. Pass `selector` to reveal a group of
 * descendants with a stagger (the wrapper uses `display: contents`, so layout
 * is untouched).
 */
export default function Reveal({
  children,
  delay = 0,
  selector,
  stagger = 0.08,
  y = 18,
  duration = 0.72,
  start = 'top 88%',
}) {
  const scopeRef = useRef(null)

  useGSAP(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const scope = scopeRef.current
      const firstChild = scope.firstElementChild

      if (!selector && firstChild?.classList.contains('chapter-head')) {
        const meta = firstChild.querySelector('.chapter-meta')
        const titleGroup = firstChild.querySelectorAll('.chapter-title, .chapter-index')
        const caption = firstChild.querySelector('.chapter-caption')
        const allParts = [meta, ...titleGroup, caption].filter(Boolean)

        if (allParts.length) {
          const timeline = gsap.timeline({
            defaults: { ease: 'power3.out' },
            delay: delay / 1000,
            scrollTrigger: {
              trigger: firstChild,
              start,
              once: true,
            },
            onComplete: () => gsap.set(allParts, { clearProps: 'opacity,visibility,transform' }),
          })

          if (meta) {
            timeline.fromTo(meta, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5 })
          }
          if (titleGroup.length) {
            timeline.fromTo(
              titleGroup,
              { autoAlpha: 0, y: 18 },
              { autoAlpha: 1, y: 0, duration: 0.68, stagger: 0.06 },
              meta ? '-=0.34' : 0,
            )
          }
          if (caption) {
            timeline.fromTo(
              caption,
              { autoAlpha: 0, y: 10 },
              { autoAlpha: 1, y: 0, duration: 0.55 },
              '-=0.45',
            )
          }

          return refreshAfterImages(scope)
        }
      }

      const targets = selector
        ? [...scope.querySelectorAll(selector)]
        : [firstChild].filter(Boolean)

      if (!targets.length) return undefined

      gsap.fromTo(targets, {
        autoAlpha: 0,
        y,
      }, {
        autoAlpha: 1,
        y: 0,
        duration,
        delay: delay / 1000,
        stagger,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: targets[0],
          start,
          once: true,
        },
        onComplete: () => gsap.set(targets, { clearProps: 'opacity,visibility,transform' }),
      })

      return refreshAfterImages(scope)
    })
    return () => media.revert()
  }, {
    scope: scopeRef,
    dependencies: [delay, selector, stagger, y, duration, start],
    revertOnUpdate: true,
  })

  return <div className="reveal-scope" ref={scopeRef}>{children}</div>
}
