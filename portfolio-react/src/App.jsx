import { lazy, Suspense, useCallback, useState } from 'react'
import About from './components/About'
import Analytics from './components/Analytics'
import Currently from './components/Currently'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import KeyboardShortcuts from './components/KeyboardShortcuts'
import LoadingIntro from './components/LoadingIntro'
import SkillsTicker from './components/SkillsTicker'
import StatsStrip from './components/StatsStrip'
import portfolioData from './data/portfolioData'

const Achievements = lazy(() => import('./components/Achievements'))
const Contact = lazy(() => import('./components/Contact'))
const Experience = lazy(() => import('./components/Experience'))
const Projects = lazy(() => import('./components/Projects'))
const Repositories = lazy(() => import('./components/Repositories'))
const Toolkit = lazy(() => import('./components/Toolkit'))

const Lightbox = lazy(() => import('./components/Lightbox'))

function App() {
  const [introFinished, setIntroFinished] = useState(false)
  const [lightboxRecords, setLightboxRecords] = useState(portfolioData.achievements)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [lastFocus, setLastFocus] = useState(null)

  const closeLightbox = useCallback(() => setIsLightboxOpen(false), [])
  const finishIntro = useCallback(() => setIntroFinished(true), [])

  return (
    <>
      <div className="sheet-wrapper">
        <div className="crop-mark crop-tl" aria-hidden="true" />
        <div className="crop-mark crop-tr" aria-hidden="true" />
        <div className="crop-mark crop-bl" aria-hidden="true" />
        <div className="crop-mark crop-br" aria-hidden="true" />

        <a className="skip-link" href="#mainContent">Skip to content</a>
        <Header />
        <main id="mainContent">
          <Hero introFinished={introFinished} />
          <SkillsTicker />
          <StatsStrip />
          <Currently />
          <About />
          <Suspense fallback={<section id="toolkit" className="plate-section toolkit-chapter" aria-hidden="true" />}>
            <Toolkit />
          </Suspense>
          <Suspense fallback={<section id="proofs" className="plate-section projects-chapter" aria-hidden="true" />}>
            <Projects />
          </Suspense>
          <Suspense fallback={<section id="experience" className="plate-section experience-chapter" aria-hidden="true" />}>
            <Experience />
          </Suspense>
          <Suspense fallback={<section id="github" className="plate-section repositories-chapter" aria-hidden="true" />}>
            <Repositories />
          </Suspense>
          <Suspense fallback={<section id="achievements" className="plate-section achievements-chapter" aria-hidden="true" />}>
            <Achievements
              onOpenProof={(records, index, trigger) => {
                setLightboxRecords(records)
                setLastFocus(trigger)
                setLightboxIndex(index)
                setIsLightboxOpen(true)
              }}
            />
          </Suspense>
          <Suspense fallback={<section id="contact" className="plate-section contact-chapter" aria-hidden="true" />}>
            <Contact />
          </Suspense>
        </main>
        <Footer />
      </div>

      {lightboxIndex !== null && (
        <Suspense fallback={null}>
          <Lightbox
            records={lightboxRecords}
            index={lightboxIndex}
            isOpen={isLightboxOpen}
            onClose={closeLightbox}
            onChange={setLightboxIndex}
            returnFocus={lastFocus}
          />
        </Suspense>
      )}
      <LoadingIntro onFinished={finishIntro} />
      <KeyboardShortcuts />
      <Analytics />
    </>
  )
}

export default App
