import { useQuery } from '@tanstack/react-query'
import { Loader2, AlertCircle, Flame } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fetchStats } from '../api/stats'
import ProgressRing from '../components/ProgressRing'
import StatsChart from '../components/StatsChart'
import { CATEGORIES, getISOWeek } from '../types'

export default function StatsPage() {
  const { selectedUser, currentWeek, currentYear } = useApp()
  const { week: todayWeek, year: todayYear } = getISOWeek(new Date())

  const { data: stats = [], isLoading, isError } = useQuery({
    queryKey: ['stats', selectedUser?.id, 12],
    queryFn: () => fetchStats(selectedUser!.id, 12),
    enabled: !!selectedUser,
    retry: false,
    staleTime: 60_000,
  })

  const sorted = [...stats].sort((a, b) =>
    a.year !== b.year ? a.year - b.year : a.weekNumber - b.weekNumber
  )

  const currentStats = stats.find(
    s => s.weekNumber === currentWeek && s.year === currentYear
  ) ?? stats.find(s => s.weekNumber === todayWeek && s.year === todayYear)

  const overallPct = currentStats ? Math.round(currentStats.overallScore) : 0

  // Streak: consecutive weeks (descending from most recent) with overallScore >= 50
  const streakCount = (() => {
    const desc = [...sorted].reverse()
    let count = 0
    for (const s of desc) {
      if (s.overallScore >= 50) count++
      else break
    }
    return count
  })()

  const categoryScores = currentStats
    ? [
        { name: 'HEALTH' as const, score: currentStats.healthScore },
        { name: 'FOOD' as const, score: currentStats.foodScore },
        { name: 'MIND_SOUL' as const, score: currentStats.mindSoulScore },
        { name: 'RELATIONSHIPS' as const, score: currentStats.relationshipsScore },
      ]
    : []

  if (!selectedUser) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center pb-24">
        <p className="text-white/40 text-sm">Select a user to view stats.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] pb-28 animate-fade-in">
      {/* Header */}
      <div className="px-4 pt-14 pb-2">
        <h1 className="text-2xl font-bold text-white tracking-tight">Stats</h1>
        <p className="text-sm text-white/30 mt-0.5">Your progress over time</p>
      </div>

      {isError && (
        <div className="mx-4 mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-xs text-red-300">Could not load stats. Is the backend running?</p>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-white/30" />
        </div>
      ) : stats.length === 0 ? (
        <div className="px-4 py-16 text-center">
          <p className="text-4xl mb-4">📊</p>
          <p className="text-white/40 text-sm">
            Complete some tasks to see your stats here.
          </p>
        </div>
      ) : (
        <div className="px-4 space-y-4">
          {/* Score + Streak */}
          <div className="grid grid-cols-2 gap-3">
            {/* Overall ring */}
            <div className="rounded-2xl bg-[#1A1A1A] border border-[#2A2A2A] p-4 flex flex-col items-center justify-center">
              <p className="text-xs text-white/30 uppercase tracking-widest mb-3 font-medium">
                This Week
              </p>
              <ProgressRing
                pct={overallPct}
                size={90}
                strokeWidth={7}
                color="#FFFFFF"
                label={`${overallPct}%`}
                sublabel="score"
              />
            </div>

            {/* Streak */}
            <div className="rounded-2xl bg-[#1A1A1A] border border-[#2A2A2A] p-4 flex flex-col items-center justify-center">
              <p className="text-xs text-white/30 uppercase tracking-widest mb-3 font-medium">
                Streak
              </p>
              <div className="flex flex-col items-center">
                <div className="flex items-center gap-1.5 mb-1">
                  <Flame
                    size={28}
                    className={streakCount > 0 ? 'text-orange-400' : 'text-white/10'}
                    fill={streakCount > 0 ? 'currentColor' : 'none'}
                  />
                </div>
                <span className="text-3xl font-bold text-white tabular-nums leading-none">
                  {streakCount}
                </span>
                <span className="text-xs text-white/30 mt-1">
                  {streakCount === 1 ? 'week' : 'weeks'}
                </span>
              </div>
            </div>
          </div>

          {/* Category breakdown */}
          {categoryScores.length > 0 && (
            <div className="rounded-2xl bg-[#1A1A1A] border border-[#2A2A2A] p-4">
              <p className="text-xs text-white/30 uppercase tracking-widest mb-4 font-medium">
                Category Scores
              </p>
              <div className="space-y-4">
                {CATEGORIES.map(meta => {
                  const entry = categoryScores.find(c => c.name === meta.name)
                  const score = entry ? Math.round(entry.score) : 0
                  return (
                    <div key={meta.name}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="text-base leading-none">{meta.icon}</span>
                          <span className="text-sm font-medium text-white/70">{meta.label}</span>
                        </div>
                        <span className="text-sm font-bold tabular-nums" style={{ color: meta.color }}>
                          {score}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/8 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700 ease-out"
                          style={{
                            width: `${score}%`,
                            backgroundColor: meta.color,
                            boxShadow: `0 0 6px ${meta.color}55`,
                          }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Bar chart */}
          <div className="rounded-2xl bg-[#1A1A1A] border border-[#2A2A2A] p-4">
            <p className="text-xs text-white/30 uppercase tracking-widest mb-4 font-medium">
              Last 12 Weeks
            </p>
            <StatsChart
              stats={stats}
              highlightWeek={currentWeek}
              highlightYear={currentYear}
            />
            <div className="flex items-center justify-between mt-2 px-1">
              <span className="text-[10px] text-white/20">Older</span>
              <span className="text-[10px] text-white/20">Recent</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
