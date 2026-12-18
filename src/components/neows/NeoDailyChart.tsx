import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatWeekdayDay, formatWeekdayDayMonth } from '../../lib/format'
import type { DailyApproachCount } from '../../lib/neows'
import { colors } from '../../styles/tokens'
import styles from './NeoDailyChart.module.css'

interface NeoDailyChartProps {
  days: DailyApproachCount[]
}

interface TooltipProps {
  active?: boolean
  payload?: { payload: DailyApproachCount }[]
}

function DayTooltip({ active, payload }: TooltipProps) {
  if (!active || !payload?.length) return null
  const day = payload[0].payload
  return (
    <div className={styles.tooltip}>
      <p className={styles.tooltipDate}>{formatWeekdayDayMonth(day.date)}</p>
      <p className={styles.tooltipCount}>
        {day.count} {day.count === 1 ? 'asteroide' : 'asteroides'}
      </p>
      {day.hazardousCount > 0 && (
        <p className={styles.tooltipHazard}>
          {day.hazardousCount}{' '}
          {day.hazardousCount === 1 ? 'potencialmente peligroso' : 'potencialmente peligrosos'}
        </p>
      )}
    </div>
  )
}

function NeoDailyChart({ days }: NeoDailyChartProps) {
  const description = days
    .map(
      (day) =>
        `${formatWeekdayDayMonth(day.date)}: ${day.count}` +
        (day.hazardousCount > 0
          ? ` (${day.hazardousCount} ${day.hazardousCount === 1 ? 'peligroso' : 'peligrosos'})`
          : ''),
    )
    .join('; ')

  return (
    <figure className={styles.figure}>
      <figcaption className={styles.caption}>Acercamientos por día</figcaption>
      <div role="img" aria-label={`Asteroides por día. ${description}.`}>
        <ResponsiveContainer width="100%" height={190}>
          <BarChart data={days} margin={{ top: 20, right: 0, bottom: 0, left: 0 }}>
            <XAxis
              dataKey="date"
              tickFormatter={formatWeekdayDay}
              tick={{ fill: colors.text.muted, fontSize: 12 }}
              axisLine={{ stroke: colors.border.subtle }}
              tickLine={false}
              interval={0}
            />
            <YAxis hide allowDecimals={false} />
            <Tooltip
              content={<DayTooltip />}
              cursor={{ fill: colors.background.surfaceElevated }}
            />
            <Bar
              dataKey="count"
              radius={[6, 6, 2, 2]}
              maxBarSize={44}
              label={{ position: 'top', fill: colors.text.secondary, fontSize: 12 }}
            >
              {days.map((day) => (
                <Cell
                  key={day.date}
                  fill={day.hazardousCount > 0 ? colors.semantic.warning : colors.chart.bar}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className={styles.legend} aria-hidden="true">
        <span>
          <span className={styles.swatch} style={{ background: colors.chart.bar }} />
          Sin peligrosos
        </span>
        <span>
          <span className={styles.swatch} style={{ background: colors.semantic.warning }} />
          Incluye uno peligroso
        </span>
      </div>
    </figure>
  )
}

export default NeoDailyChart

export function NeoDailyChartSkeleton() {
  return <div className={styles.skeleton} aria-hidden="true" />
}
