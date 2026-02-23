import { useNavigate } from 'react-router-dom'
import type { CategoryMeta } from '../types'

interface Props {
  meta: CategoryMeta
  completed: number
  total: number
  onClick?: () => void
}

export default function CategoryCard({ meta, completed, total, onClick }: Props) {
  const navigate = useNavigate()
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0

  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      navigate('/week')
    }
  }

  return (
    <button
      onClick={handleClick}
      className="w-full text-left rounded-2xl p-4 transition-all duration-200 active:scale-[0.98] hover:brightness-110"
      style={{ backgroundColor: meta.bg, border: `1px solid ${meta.color}22` }}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl leading-none">{meta.icon}</span>
          <span className="text-sm font-semibold tracking-wide uppercase text-white/80">
            {meta.label}
          </span>
        </div>
        <span
          className="text-lg font-bold tabular-nums"
          style={{ color: meta.color }}
        >
          {pct}%
        </span>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 rounded-full bg-white/10 mb-3 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${pct}%`,
            backgroundColor: meta.color,
            boxShadow: `0 0 8px ${meta.color}66`,
          }}
        />
      </div>

      {/* Task count */}
      <p className="text-xs text-white/40 font-medium">
        {total === 0 ? (
          <span className="italic">No tasks yet</span>
        ) : (
          <>
            <span style={{ color: meta.color }}>{completed}</span>
            <span> / {total} complete</span>
          </>
        )}
      </p>
    </button>
  )
}
