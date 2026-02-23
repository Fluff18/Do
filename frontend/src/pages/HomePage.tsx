import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Loader2, AlertCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fetchTasks } from '../api/tasks'
import { fetchStats } from '../api/stats'
import CategoryCard from '../components/CategoryCard'
import ProgressRing from '../components/ProgressRing'
import UserSelector from '../components/UserSelector'
import { CATEGORIES, getISOWeek } from '../types'

export default function HomePage() {
  const { selectedUser, currentWeek, currentYear } = useApp()
  const navigate = useNavigate()
  const { week: todayWeek, year: todayYear } = getISOWeek(new Date())

  const { data: tasks = [], isLoading: tasksLoading, isError: tasksError } = useQuery({
    queryKey: ['tasks', selectedUser?.id, currentWeek, currentYear],
    queryFn: () => fetchTasks(selectedUser!.id, currentWeek, currentYear),
    enabled: !!selectedUser,
    retry: false,
    staleTime: 30_000,
  })

  const { data: stats = [] } = useQuery({
    queryKey: ['stats', selectedUser?.id],
    queryFn: () => fetchStats(selectedUser!.id, 1),
    enabled: !!selectedUser,
    retry: false,
    staleTime: 60_000,
  })

  const currentStats = stats.find(s => s.weekNumber === todayWeek && s.year === todayYear)

  const overallPct = currentStats
    ? Math.round(currentStats.overallScore)
    : (() => {
        const total = tasks.length
        if (total === 0) return 0
        const done = tasks.filter(t => t.completed).length
        return Math.round((done / total) * 100)
      })()

  const today = new Date()
  const dateLabel = today.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  return (
    <div className="min-h-screen bg-[#0F0F0F] pb-24 animate-fade-in">
      {/* Header */}
      <div className="px-4 pt-14 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs text-white/30 font-medium tracking-widest uppercase mb-1">
              {dateLabel}
            </p>
            <h1 className="text-3xl font-bold text-white tracking-tight">
              Do
            </h1>
            <p className="text-sm text-white/40 mt-0.5">
              Week {currentWeek} · {currentYear}
            </p>
          </div>
          <UserSelector />
        </div>
      </div>

      {/* No user state */}
      {!selectedUser && (
        <div className="px-4 py-12 text-center">
          <p className="text-2xl mb-3">👋</p>
          <p className="text-white/60 text-sm">Select or create a user to get started.</p>
        </div>
      )}

      {selectedUser && (
        <>
          {/* Error state */}
          {tasksError && (
            <div className="mx-4 mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20">
              <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
              <p className="text-xs text-red-300">
                Could not load tasks. Is the backend running?
              </p>
            </div>
          )}

          {/* Category cards */}
          {tasksLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={24} className="animate-spin text-white/30" />
            </div>
          ) : (
            <div className="px-4 grid grid-cols-2 gap-3 mb-6">
              {CATEGORIES.map(meta => {
                const catTasks = tasks.filter(t => t.category.name === meta.name)
                const completed = catTasks.filter(t => t.completed).length
                return (
                  <CategoryCard
                    key={meta.name}
                    meta={meta}
                    completed={completed}
                    total={catTasks.length}
                    onClick={() => navigate('/week')}
                  />
                )
              })}
            </div>
          )}

          {/* Weekly overview */}
          {!tasksLoading && (
            <div className="mx-4 rounded-2xl bg-[#1A1A1A] border border-[#2A2A2A] p-5">
              <p className="text-xs text-white/30 font-medium tracking-widest uppercase mb-4">
                This Week's Overview
              </p>
              <div className="flex items-center justify-between">
                <ProgressRing
                  pct={overallPct}
                  size={110}
                  strokeWidth={9}
                  color="#FFFFFF"
                  label={`${overallPct}%`}
                  sublabel="overall"
                />
                <div className="flex-1 pl-6 space-y-3">
                  {CATEGORIES.map(meta => {
                    const catTasks = tasks.filter(t => t.category.name === meta.name)
                    const done = catTasks.filter(t => t.completed).length
                    const pct = catTasks.length > 0 ? Math.round((done / catTasks.length) * 100) : 0
                    return (
                      <div key={meta.name}>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs text-white/50 truncate">{meta.label}</span>
                          <span className="text-xs font-semibold" style={{ color: meta.color }}>
                            {pct}%
                          </span>
                        </div>
                        <div className="h-1 rounded-full bg-white/8 overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{ width: `${pct}%`, backgroundColor: meta.color }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
