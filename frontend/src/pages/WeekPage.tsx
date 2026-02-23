import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Loader2, AlertCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fetchTasks, createTask, updateTask, deleteTask } from '../api/tasks'
import { recalculateStats } from '../api/stats'
import TaskBar from '../components/TaskBar'
import WeekNav from '../components/WeekNav'
import { CATEGORIES, getCategoryMeta } from '../types'
import type { CategoryName, Task } from '../types'

const MAX_TASKS = 5

export default function WeekPage() {
  const { selectedUser, currentWeek, currentYear, goToPrevWeek, goToNextWeek, isCurrentWeek } = useApp()
  const queryClient = useQueryClient()
  const [addingCategory, setAddingCategory] = useState<CategoryName | null>(null)
  const [newTitle, setNewTitle] = useState('')

  const tasksKey = ['tasks', selectedUser?.id, currentWeek, currentYear]

  const { data: tasks = [], isLoading, isError } = useQuery({
    queryKey: tasksKey,
    queryFn: () => fetchTasks(selectedUser!.id, currentWeek, currentYear),
    enabled: !!selectedUser,
    retry: false,
    staleTime: 30_000,
  })

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: tasksKey })
    if (selectedUser) {
      recalculateStats(selectedUser.id, currentWeek, currentYear)
        .then(() => queryClient.invalidateQueries({ queryKey: ['stats', selectedUser.id] }))
        .catch(() => {/* stats recalc is best-effort */})
    }
  }

  const toggleMutation = useMutation({
    mutationFn: ({ task }: { task: Task }) =>
      updateTask(task.id, { completed: !task.completed }),
    onMutate: async ({ task }) => {
      await queryClient.cancelQueries({ queryKey: tasksKey })
      const prev = queryClient.getQueryData<Task[]>(tasksKey)
      queryClient.setQueryData<Task[]>(tasksKey, old =>
        old?.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t)
      )
      return { prev }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(tasksKey, ctx.prev)
    },
    onSettled: invalidate,
  })

  const renameMutation = useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) => updateTask(id, { title }),
    onSettled: invalidate,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteTask(id),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: tasksKey })
      const prev = queryClient.getQueryData<Task[]>(tasksKey)
      queryClient.setQueryData<Task[]>(tasksKey, old => old?.filter(t => t.id !== id))
      return { prev }
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) queryClient.setQueryData(tasksKey, ctx.prev)
    },
    onSettled: invalidate,
  })

  const addMutation = useMutation({
    mutationFn: ({ category, title, order }: { category: CategoryName; title: string; order: number }) =>
      createTask(selectedUser!.id, {
        title,
        categoryName: category,
        weekNumber: currentWeek,
        year: currentYear,
        order,
      }),
    onSuccess: () => {
      setAddingCategory(null)
      setNewTitle('')
      invalidate()
    },
  })

  const handleAddSubmit = (category: CategoryName) => {
    const trimmed = newTitle.trim()
    if (!trimmed) return
    const catTasks = tasks.filter(t => t.category.name === category)
    if (catTasks.length >= MAX_TASKS) return
    const order = catTasks.length + 1
    addMutation.mutate({ category, title: trimmed, order })
  }

  const handleAddKeyDown = (e: React.KeyboardEvent, category: CategoryName) => {
    if (e.key === 'Enter') handleAddSubmit(category)
    if (e.key === 'Escape') { setAddingCategory(null); setNewTitle('') }
  }

  if (!selectedUser) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center pb-24">
        <div className="text-center px-6">
          <p className="text-3xl mb-3">🙋</p>
          <p className="text-white/50 text-sm">Select a user from the Home tab to get started.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] pb-28 animate-fade-in">
      {/* Week nav */}
      <div className="pt-12 pb-2">
        <WeekNav
          week={currentWeek}
          year={currentYear}
          onPrev={goToPrevWeek}
          onNext={goToNextWeek}
          isCurrentWeek={isCurrentWeek}
        />
      </div>

      {/* Error */}
      {isError && (
        <div className="mx-4 mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-xs text-red-300">Could not load tasks. Is the backend running?</p>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-white/30" />
        </div>
      ) : (
        <div className="px-4 space-y-6">
          {CATEGORIES.map(meta => {
            const catTasks = tasks
              .filter(t => t.category.name === meta.name)
              .sort((a, b) => a.order - b.order)
            const isAdding = addingCategory === meta.name
            const canAdd = catTasks.length < MAX_TASKS

            return (
              <div key={meta.name} className="animate-slide-up">
                {/* Category header */}
                <div className="flex items-center gap-2 mb-3 px-1">
                  <span className="text-lg leading-none">{meta.icon}</span>
                  <h2 className="text-sm font-semibold tracking-wider uppercase" style={{ color: meta.color }}>
                    {meta.label}
                  </h2>
                  <span className="text-xs text-white/20 ml-auto">
                    {catTasks.length}/{MAX_TASKS}
                  </span>
                </div>

                {/* Tasks */}
                <div className="space-y-1.5">
                  {catTasks.length === 0 && !isAdding && (
                    <div className="px-4 py-4 rounded-xl border border-dashed border-[#2A2A2A] text-center">
                      <p className="text-xs text-white/20 italic">No tasks this week</p>
                    </div>
                  )}
                  {catTasks.map(task => (
                    <TaskBar
                      key={task.id}
                      task={task}
                      color={getCategoryMeta(task.category.name).color}
                      onToggle={() => toggleMutation.mutate({ task })}
                      onDelete={() => deleteMutation.mutate(task.id)}
                      onRename={title => renameMutation.mutate({ id: task.id, title })}
                      disabled={toggleMutation.isPending || deleteMutation.isPending}
                    />
                  ))}

                  {/* Inline add form */}
                  {isAdding && (
                    <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-[#252525]">
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: meta.color }}
                      />
                      <input
                        autoFocus
                        type="text"
                        placeholder="Task title…"
                        value={newTitle}
                        onChange={e => setNewTitle(e.target.value)}
                        onKeyDown={e => handleAddKeyDown(e, meta.name)}
                        className="flex-1 bg-transparent text-sm text-white placeholder-white/20 outline-none"
                        maxLength={100}
                      />
                      <button
                        onClick={() => handleAddSubmit(meta.name)}
                        disabled={!newTitle.trim() || addMutation.isPending}
                        className="text-xs font-semibold px-3 py-1 rounded-lg transition-colors disabled:opacity-30"
                        style={{ backgroundColor: `${meta.color}22`, color: meta.color }}
                      >
                        {addMutation.isPending ? '…' : 'Add'}
                      </button>
                      <button
                        onClick={() => { setAddingCategory(null); setNewTitle('') }}
                        className="text-xs text-white/30 hover:text-white/60 px-1"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

                {/* Add button */}
                {!isAdding && canAdd && (
                  <button
                    onClick={() => { setAddingCategory(meta.name); setNewTitle('') }}
                    className="mt-2 flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white/30 hover:text-white/60 transition-colors rounded-xl hover:bg-white/5 w-full"
                  >
                    <Plus size={13} />
                    <span>Add task</span>
                  </button>
                )}
                {!isAdding && !canAdd && (
                  <p className="mt-2 px-4 text-xs text-white/15 italic">
                    Max {MAX_TASKS} tasks reached
                  </p>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
