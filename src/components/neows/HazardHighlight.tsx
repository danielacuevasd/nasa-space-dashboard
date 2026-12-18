import { useNeoWs } from '../../hooks/useNeoWs'
import { formatNumber, formatWeekdayDayMonth } from '../../lib/format'
import { displayAsteroidName, sortByDistance } from '../../lib/neows'
import styles from './HazardHighlight.module.css'

interface HazardHighlightProps {
  date: string
}

/** The closest potentially hazardous asteroid of the window, or the all-clear. */
function HazardHighlight({ date }: HazardHighlightProps) {
  const { data: asteroids } = useNeoWs(date)
  if (!asteroids) return null

  const hazard = sortByDistance(asteroids).find((asteroid) => asteroid.isPotentiallyHazardous)

  if (!hazard) {
    return (
      <article className={styles.card}>
        <span className={styles.label}>Asteroides peligrosos</span>
        <p className={styles.clear}>
          Ninguno potencialmente peligroso se acerca a la Tierra en estos días.
        </p>
      </article>
    )
  }

  return (
    <article className={`${styles.card} ${styles.warning}`} aria-labelledby="hazard-name">
      <span className={styles.label}>Peligroso más cercano</span>
      <div className={styles.row}>
        <h2 id="hazard-name" className={styles.name}>
          {displayAsteroidName(hazard.name)}
        </h2>
        <span className={styles.date}>{formatWeekdayDayMonth(hazard.approachDate)}</span>
      </div>
      <dl className={styles.facts}>
        <div>
          <dt>Distancia</dt>
          <dd>{formatNumber(hazard.missDistanceLunar, 1)} DL</dd>
        </div>
        <div>
          <dt>Diámetro</dt>
          <dd>
            {formatNumber(hazard.estimatedDiameterMinMeters)}–
            {formatNumber(hazard.estimatedDiameterMaxMeters)} m
          </dd>
        </div>
        <div>
          <dt>Velocidad</dt>
          <dd>{formatNumber(hazard.relativeVelocityKmPerHour)} km/h</dd>
        </div>
      </dl>
    </article>
  )
}

export default HazardHighlight
