import { formatNumber, formatWeekdayDay } from '../../lib/format'
import { displayAsteroidName } from '../../lib/neows'
import type { NearEarthObject } from '../../types/neows'
import styles from './NeoTable.module.css'

interface NeoTableProps {
  asteroids: NearEarthObject[]
  caption: string
}

function NeoTable({ asteroids, caption }: NeoTableProps) {
  return (
    <div className={styles.scroller}>
      <table className={styles.table}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Asteroide</th>
            <th scope="col">Fecha</th>
            <th scope="col" className={styles.numeric}>
              Distancia
            </th>
            <th scope="col" className={`${styles.numeric} ${styles.optional}`}>
              Diámetro
            </th>
            <th scope="col" className={`${styles.numeric} ${styles.optional}`}>
              Velocidad
            </th>
          </tr>
        </thead>
        <tbody>
          {asteroids.map((asteroid) => (
            <tr key={asteroid.id}>
              <th scope="row" className={styles.name}>
                <span className={styles.nameCell}>
                  {displayAsteroidName(asteroid.name)}
                  {asteroid.isPotentiallyHazardous && (
                    <span className={styles.badge}>Peligroso</span>
                  )}
                </span>
              </th>
              <td className={styles.secondary}>{formatWeekdayDay(asteroid.approachDate)}</td>
              <td className={styles.numeric}>{formatNumber(asteroid.missDistanceLunar, 1)} DL</td>
              <td className={`${styles.numeric} ${styles.secondary} ${styles.optional}`}>
                {formatNumber(asteroid.estimatedDiameterMinMeters)}–
                {formatNumber(asteroid.estimatedDiameterMaxMeters)} m
              </td>
              <td className={`${styles.numeric} ${styles.secondary} ${styles.optional}`}>
                {formatNumber(asteroid.relativeVelocityKmPerHour)} km/h
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default NeoTable
