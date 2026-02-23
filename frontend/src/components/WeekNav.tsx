import { ChevronLeft, ChevronRight } from 'lucide-react'
import { getISOWeek } from '../types'

interface Props {
  week: number
  year: number
  onPrev: () => void
  onNext: () => void
  isCurrentWeek: boolean
}

export default function WeekNav({ week, year, onPrev, onNext, isCurrentWeek }: Props) {
  const { week: todayWeek, year: todayYear } = getISOWeek(new Date())
  const isFuture = year > todayYear || (year === todayYear && week > todayWeek)

  return (
    <div className="flex items-center justify-between px-4 py-3">
      <button
        onClick={onPrev}
        className="p-2 rounded-xl hover:bg-white/10 active:bg-white/20 transition-colors"
        aria-label="Previous week"
      >
        <ChevronLeft size={20} className="text-white/60" />
      </button>

      <div className="flex flex-col items-center">
        <div className="flex items-center gap-2">
          <span className="text-base font-semibold text-white">
            Week {week}
          </span>
          <span className="text-base font-light text-white/40">{year}</span>
          {isCurrentWeek && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/10 text-white/60 tracking-wider uppercase">
              Now
            </span>
          )}
        </div>
      </div>

      <button
        onClick={onNext}
        disabled={isFuture}
        className={`p-2 rounded-xl transition-colors ${
          isFuture
            ? 'opacity-20 cursor-not-allowed'
            : 'hover:bg-white/10 active:bg-white/20'
        }`}
        aria-label="Next week"
      >
        <ChevronRight size={20} className="text-white/60" />
      </button>
    </div>
  )
}
