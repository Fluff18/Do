import type { WeeklyStats } from '../types'

interface Props {
  stats: WeeklyStats[]
  highlightWeek?: number
  highlightYear?: number
}

export default function StatsChart({ stats, highlightWeek, highlightYear }: Props) {
  if (stats.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-white/30 text-sm italic">
        No history yet
      </div>
    )
  }

  // Reverse so oldest is on left
  const sorted = [...stats].sort((a, b) =>
    a.year !== b.year ? a.year - b.year : a.weekNumber - b.weekNumber
  )
  const max = 100

  return (
    <div className="flex items-end gap-1.5 h-32 px-1">
      {sorted.map(s => {
        const height = Math.max(4, (s.overallScore / max) * 100)
        const isHighlight =
          s.weekNumber === highlightWeek && s.year === highlightYear
        const isGood = s.overallScore >= 50

        return (
          <div
            key={`${s.year}-${s.weekNumber}`}
            className="flex-1 flex flex-col items-center justify-end gap-1 group"
          >
            {/* Tooltip on hover */}
            <div className="hidden group-hover:flex absolute -translate-y-8 bg-[#2F2F2F] border border-[#444] rounded-lg px-2 py-1 text-[10px] text-white whitespace-nowrap z-10 pointer-events-none">
              W{s.weekNumber} — {Math.round(s.overallScore)}%
            </div>

            <div
              className="w-full rounded-t-sm transition-all duration-300 relative"
              style={{
                height: `${height}%`,
                backgroundColor: isHighlight
                  ? '#FFFFFF'
                  : isGood
                  ? 'rgba(255,255,255,0.5)'
                  : 'rgba(255,255,255,0.15)',
                boxShadow: isHighlight ? '0 0 8px rgba(255,255,255,0.4)' : 'none',
              }}
            />
            <span className="text-[8px] text-white/25 tabular-nums leading-none">
              {s.weekNumber}
            </span>
          </div>
        )
      })}
    </div>
  )
}
