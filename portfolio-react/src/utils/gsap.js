import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(useGSAP, ScrollTrigger)

export { gsap, ScrollTrigger }

export function animateCardBatch(container, animatedIds) {
  const cards = [...container.querySelectorAll('[data-gsap-card]')]
  const newCards = cards.filter((card) => !animatedIds.has(card.dataset.cardId))
  const animatedCards = cards.filter((card) => animatedIds.has(card.dataset.cardId))

  if (newCards.length) {
    gsap.set(newCards, { autoAlpha: 0, y: 18 })
  }
  if (animatedCards.length) {
    gsap.set(animatedCards, { clearProps: 'opacity,visibility,transform' })
  }

  if (newCards.length) {
    ScrollTrigger.batch(newCards, {
      start: 'top 88%',
      once: true,
      onEnter: (batch) => {
        batch.forEach((card) => animatedIds.add(card.dataset.cardId))
        gsap.to(batch, {
          autoAlpha: 1,
          y: 0,
          duration: 0.72,
          ease: 'power3.out',
          stagger: 0.1,
          overwrite: true,
          onComplete: () => gsap.set(batch, { clearProps: 'opacity,visibility,transform' }),
        })
      },
    })
  }
}

let refreshOuterFrame = 0
let refreshInnerFrame = 0
const refreshTokens = new Set()

function clearScheduledRefreshFrames() {
  window.cancelAnimationFrame(refreshOuterFrame)
  window.cancelAnimationFrame(refreshInnerFrame)
  refreshOuterFrame = 0
  refreshInnerFrame = 0
}

export function scheduleScrollRefresh() {
  const token = {}
  refreshTokens.add(token)

  if (!refreshOuterFrame) {
    refreshOuterFrame = window.requestAnimationFrame(() => {
      refreshOuterFrame = 0
      refreshInnerFrame = window.requestAnimationFrame(() => {
        refreshInnerFrame = 0
        if (!refreshTokens.size) return
        refreshTokens.clear()
        ScrollTrigger.refresh(true)
      })
    })
  }

  return () => {
    refreshTokens.delete(token)
    if (!refreshTokens.size) {
      clearScheduledRefreshFrames()
    }
  }
}

export function refreshAfterImages(container) {
  const pendingImages = [...container.querySelectorAll('img')].filter((image) => !image.complete)
  let cancelScheduledRefresh = scheduleScrollRefresh()

  // Coalesce every late image into a single scheduled refresh.
  const onImageDone = () => {
    cancelScheduledRefresh()
    cancelScheduledRefresh = scheduleScrollRefresh()
  }

  pendingImages.forEach((image) => {
    image.addEventListener('load', onImageDone, { once: true })
    image.addEventListener('error', onImageDone, { once: true })
  })

  return () => {
    cancelScheduledRefresh()
    pendingImages.forEach((image) => {
      image.removeEventListener('load', onImageDone)
      image.removeEventListener('error', onImageDone)
    })
  }
}
