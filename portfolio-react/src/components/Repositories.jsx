import portfolioData from '../data/portfolioData'
import Reveal from './Reveal'

export default function Repositories() {
  return (
    <section className="plate-section repositories-chapter" id="github" aria-labelledby="repositories-title">
      <Reveal y={16}>
        <header className="chapter-head">
          <div className="chapter-meta">
            <span className="chapter-plate">Index No. 01 – 02</span>
            <span className="chapter-class">Open Source Register</span>
            <span className="chapter-edition">MMS / Portfolio 2026</span>
          </div>
          <div className="chapter-title-row">
            <div className="chapter-title-group">
              <h2 className="chapter-title" id="repositories-title">{portfolioData.repositoriesCopy.title}</h2>
              <p className="chapter-caption">Public code &amp; working repositories</p>
            </div>
            <span className="chapter-index" aria-hidden="true">02</span>
          </div>
        </header>
      </Reveal>

      <Reveal y={12}>
        <div className="repository-index-bar">
          <span className="repository-index-label" aria-hidden="true">Register /</span>
          <a
            className="repository-profile-link"
            href={portfolioData.personal.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            {portfolioData.repositoriesCopy.profileLink} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </Reveal>

      <div className="repository-plates">
        {portfolioData.repositories.map((repo, index) => (
          <Reveal key={repo.name} y={16}>
            <a
              className="repository-plate"
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${repo.name}, ${repo.language}. ${repo.description} (opens in a new tab)`}
            >
              <span className="repository-ordinal" aria-hidden="true">R–{String(index + 1).padStart(2, '0')}</span>
              <span className="repository-plate-body">
                <span className="repository-language">{repo.language}</span>
                <span className="repository-name">{repo.name}</span>
                <span className="repository-description">{repo.description}</span>
              </span>
              <span className="repository-plate-foot">
                <span>GitHub</span>
                <span className="repository-arrow" aria-hidden="true">↗</span>
              </span>
            </a>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
