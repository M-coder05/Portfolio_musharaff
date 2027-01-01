import portfolioData from '../data/portfolioData'
import Reveal from './Reveal'

const { personal, achievements } = portfolioData

export default function About() {
  return (
    <section className="plate-section about-chapter" id="about" aria-labelledby="aboutTitle">
      <Reveal y={16}>
        <header className="chapter-head">
          <div className="chapter-meta">
            <span className="chapter-plate">Plate No. 02</span>
            <span className="chapter-class">Colophon &amp; Biography</span>
            <span className="chapter-edition">MMS / Portfolio 2026</span>
          </div>
          <div className="chapter-title-row">
            <div className="chapter-title-group">
              <h2 className="chapter-title" id="aboutTitle">About</h2>
              <p className="chapter-caption">Background, education &amp; standing</p>
            </div>
            <span className="chapter-index" aria-hidden="true">02</span>
          </div>
        </header>
      </Reveal>

      <div className="about-grid">
        <div className="about-editorial">
          <Reveal selector=".about-prose p" stagger={0.08} y={16}>
            <div className="about-prose" id="imprintProse">
              <p className="about-lead">{personal.summaryParagraphs[0]}</p>
              <p>{personal.summaryParagraphs[1]}</p>
              <p className="about-note">
                I am interested in building practical software solutions and continue to develop my frontend skills alongside my studies in AI/ML and Computer Vision.
              </p>
            </div>
          </Reveal>
        </div>

        <Reveal selector=".about-facts-head, .about-fact" stagger={0.05} y={12}>
          <aside className="about-facts" aria-label="Official Facts Column">
            <div className="about-facts-head">
              <span>Register Record</span>
              <span aria-hidden="true">No. 02</span>
            </div>
            <div className="about-facts-ledger" id="imprintFacts">
              <div className="about-fact about-fact-program">
                <span className="about-fact-index" aria-hidden="true">01</span>
                <span className="about-fact-key">Current Academic Program</span>
                <span className="about-fact-value">{personal.education.degree}</span>
                <span className="about-fact-meta">
                  {personal.education.period} <span aria-hidden="true">•</span> CGPA {personal.education.cgpa}
                </span>
              </div>

              <div className="about-fact">
                <span className="about-fact-index" aria-hidden="true">02</span>
                <span className="about-fact-key">Institution</span>
                <span className="about-fact-value">{personal.education.institution}</span>
              </div>

              <div className="about-fact">
                <span className="about-fact-index" aria-hidden="true">03</span>
                <span className="about-fact-key">Location Base</span>
                <span className="about-fact-value">{personal.location}</span>
              </div>

              <div className="about-fact">
                <span className="about-fact-index" aria-hidden="true">04</span>
                <span className="about-fact-key">Spoken &amp; Written Languages</span>
                <div className="about-lang-tags">
                  {personal.languages.map((language) => (
                    <span className="about-lang-tag" key={language}>{language}</span>
                  ))}
                </div>
              </div>

              <div className="about-fact about-fact-record">
                <span className="about-fact-index" aria-hidden="true">05</span>
                <span className="about-fact-key">Verified Achievements &amp; Credentials</span>
                <span className="about-fact-value about-fact-record-value">
                  <strong>{achievements.length}</strong>
                  <span>Verified Records on File</span>
                </span>
              </div>
            </div>
          </aside>
        </Reveal>
      </div>
    </section>
  )
}
