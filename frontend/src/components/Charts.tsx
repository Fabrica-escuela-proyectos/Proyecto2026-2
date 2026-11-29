import type { PeriodOccupancy } from '../api/types'
import { formatDate, formatPercent } from '../lib/format'

export function BarList({ id, rows }: { id: string; rows: { key: string; label: string; value: number | null; display: string }[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value ?? 0))
  return (
    <div id={id} className="bar-list">
      {rows.map((row) => (
        <div key={row.key} id={`${id}-${row.key}`} className="bar-row">
          <span className="app-bar-label" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {row.label}
          </span>
          <div className="bar-track" aria-hidden>
            <div className="bar-fill" style={{ width: `${((row.value ?? 0) / max) * 100}%` }} />
          </div>
          <span className="app-bar-value" style={{ textAlign: 'right', fontWeight: 600 }}>
            {row.display}
          </span>
        </div>
      ))}
    </div>
  )
}

// un dia sin minutos disponibles se dibuja rayado: no es 0 %, es que ese dia no se atendia
export function DailyOccupancy({ id, periods }: { id: string; periods: PeriodOccupancy[] }) {
  return (
    <div id={id} className="day-columns" role="img" aria-label="Ocupación por día">
      {periods.map((period) => (
        <div
          key={period.start}
          className="day-column"
          title={`${formatDate(period.start)}: ${formatPercent(period.occupancyPercent)}`}
        >
          {period.occupancyPercent === null ? (
            <div className="col empty-col" />
          ) : (
            <div className="col" style={{ height: `${Math.max(2, period.occupancyPercent)}%` }} />
          )}
          <span>{period.start.slice(8, 10)}</span>
        </div>
      ))}
    </div>
  )
}
