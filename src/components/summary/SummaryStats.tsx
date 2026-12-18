import type { MouseEvent } from 'react'
import StatCard from './StatCard'
import { useMarsRoverPhotos } from '../../hooks/useMarsRoverPhotos'
import { useNeoWs } from '../../hooks/useNeoWs'
import { formatDateRange, formatNumber, formatWeekdayDayMonth } from '../../lib/format'
import { displayAsteroidName, getFeedEndDate, summarizeAsteroids } from '../../lib/neows'
import type { SectionId } from '../../lib/sections'
import styles from './SummaryStats.module.css'

interface SummaryStatsProps {
  date: string
  onNavigate: (section: SectionId, event: MouseEvent<HTMLAnchorElement>) => void
}

const UNAVAILABLE = '—'

function SummaryStats({ date, onNavigate }: SummaryStatsProps) {
  const neo = useNeoWs(date)
  const curiosity = useMarsRoverPhotos('curiosity', date)
  const perseverance = useMarsRoverPhotos('perseverance', date)

  const summary = neo.data ? summarizeAsteroids(neo.data, date) : undefined
  const range = formatDateRange(date, getFeedEndDate(date))
  const closest = summary?.closest
  const closestHazard = summary?.hazardous[0]

  const marsLoading = curiosity.isLoading || perseverance.isLoading
  const marsTotal =
    curiosity.data && perseverance.data ? curiosity.data.total + perseverance.data.total : undefined

  const toAsteroids = (event: MouseEvent<HTMLAnchorElement>) => onNavigate('asteroides', event)
  const toMars = (event: MouseEvent<HTMLAnchorElement>) => onNavigate('marte', event)

  return (
    <section id="resumen" aria-label="Resumen" className={styles.grid}>
      <StatCard
        href="#asteroides"
        onNavigate={toAsteroids}
        isLoading={neo.isLoading}
        label="Asteroides cercanos"
        value={summary ? formatNumber(summary.total) : UNAVAILABLE}
        detail={
          summary
            ? `${range} · ${summary.minPerDay} a ${summary.maxPerDay} por día`
            : 'No disponible'
        }
      />
      <StatCard
        href="#asteroides"
        onNavigate={toAsteroids}
        isLoading={neo.isLoading}
        tone={summary && summary.hazardous.length > 0 ? 'warning' : 'default'}
        label={
          <>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 3l10 18H2z" stroke="currentColor" strokeWidth="2" />
              <path d="M12 10v5M12 18v.5" stroke="currentColor" strokeWidth="2" />
            </svg>
            Potencialmente peligrosos
          </>
        }
        value={summary ? summary.hazardous.length : UNAVAILABLE}
        detail={
          !summary
            ? 'No disponible'
            : closestHazard
              ? `El más cercano pasa a ${formatNumber(closestHazard.missDistanceLunar, 1)} DL`
              : 'Ninguno en estos días'
        }
      />
      <StatCard
        href="#asteroides"
        onNavigate={toAsteroids}
        isLoading={neo.isLoading}
        label="Acercamiento más próximo"
        value={closest ? formatNumber(closest.missDistanceLunar, 1) : UNAVAILABLE}
        unit={closest ? 'DL' : undefined}
        detail={
          closest
            ? `${displayAsteroidName(closest.name)} · ${formatWeekdayDayMonth(closest.approachDate)} · ${Math.round(closest.estimatedDiameterMinMeters)}–${Math.round(closest.estimatedDiameterMaxMeters)} m`
            : 'No disponible'
        }
      />
      <StatCard
        href="#marte"
        onNavigate={toMars}
        isLoading={marsLoading}
        label="Fotos de Marte del día"
        value={marsTotal !== undefined ? formatNumber(marsTotal) : UNAVAILABLE}
        detail={
          curiosity.data && perseverance.data
            ? `Curiosity ${formatNumber(curiosity.data.total)} · Perseverance ${formatNumber(perseverance.data.total)}`
            : 'No disponible'
        }
      />
    </section>
  )
}

export default SummaryStats
