import portfolioData from '../data/portfolioData'
import Reveal from './Reveal'

export default function Currently() {
  return (
    <section className="currently-strip" aria-labelledby="currently-title">
      <Reveal>
        <div className="currently-label">
          <span className="currently-led" aria-hidden="true" />
          <h2 id="currently-title">{portfolioData.currentlyCopy.title}</h2>
        </div>
      </Reveal>
      <Reveal selector="li" stagger={0.07} y={12}>
        <ul className="currently-list">
          {portfolioData.currently.map((item, index) => (
            <li key={item}>
              <span className="currently-index" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  )
}
