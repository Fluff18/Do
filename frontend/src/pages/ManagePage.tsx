import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Plus, Trash2, Loader2, AlertCircle, ChevronDown } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fetchSubtasks, createSubtask, updateSubtask, deleteSubtask } from '../api/subtasks'
import { CATEGORIES } from '../types'
import type { CategoryName } from '../types'

export default function ManagePage() {
  const { selectedUser } = useApp()
  const queryClient = useQueryClient()
  const [expanded, setExpanded] = useState<CategoryName | null>(CATEGORIES[0].name)
  const [addingIn, setAddingIn] = useState<CategoryName | null>(null)
  const [newTitle, setNewTitle] = useState('')

  const subtasksKey = ['subtasks', selectedUser?.id]

  const { data: subtasks = [], isLoading, isError } = useQuery({
    queryKey: subtasksKey,
    queryFn: () => fetchSubtasks(selectedUser!.id),
    enabled: !!selectedUser,
    retry: false,
    staleTime: 30_000,
  })

  const invalidate = () => queryClient.invalidateQueries({ queryKey: subtasksKey })

  const createMutation = useMutation({
    mutationFn: (payload: { title: string; categoryName: CategoryName }) =>
      createSubtask(selectedUser!.id, payload),
    onSuccess: () => {
      setAddingIn(null)
      setNewTitle('')
      invalidate()
    },
  })

  const toggleMutation = useMutation({
    mutationFn: ({ id, active }: { id: string; active: boolean }) =>
      updateSubtask(id, { active }),
    onSettled: invalidate,
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteSubtask(id),
    onSettled: invalidate,
  })

  const handleAdd = (category: CategoryName) => {
    const trimmed = newTitle.trim()
    if (!trimmed) return
    createMutation.mutate({ title: trimmed, categoryName: category })
  }

  const handleKeyDown = (e: React.KeyboardEvent, category: CategoryName) => {
    if (e.key === 'Enter') handleAdd(category)
    if (e.key === 'Escape') { setAddingIn(null); setNewTitle('') }
  }

  if (!selectedUser) {
    return (
      <div className="min-h-screen bg-[#0F0F0F] flex items-center justify-center pb-24">
        <p className="text-white/40 text-sm">Select a user to manage subtasks.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0F0F0F] pb-28 animate-fade-in">
      {/* Header */}
      <div className="px-4 pt-14 pb-2">
        <h1 className="text-2xl font-bold text-white tracking-tight">Manage</h1>
        <p className="text-sm text-white/30 mt-0.5">Custom task templates per category</p>
      </div>

      {isError && (
        <div className="mx-4 mb-4 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20">
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-xs text-red-300">Could not load subtasks. Is the backend running?</p>
        </div>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-white/30" />
        </div>
      ) : (
        <div className="px-4 space-y-2">
          {CATEGORIES.map(meta => {
            const catSubtasks = subtasks.filter(s => s.category.name === meta.name)
            const isOpen = expanded === meta.name

            return (
              <div
                key={meta.name}
                className="rounded-2xl border border-[#2A2A2A] overflow-hidden"
                style={{ backgroundColor: '#1A1A1A' }}
              >
                {/* Accordion header */}
                <button
                  onClick={() => setExpanded(isOpen ? null : meta.name)}
                  className="w-full flex items-center justify-between px-4 py-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl leading-none">{meta.icon}</span>
                    <span
                      className="text-sm font-semibold tracking-wide"
                      style={{ color: meta.color }}
                    >
                      {meta.label}
                    </span>
                    <span className="text-xs text-white/25 bg-white/5 px-2 py-0.5 rounded-full">
                      {catSubtasks.length}
                    </span>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`text-white/30 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {/* Accordion body */}
                {isOpen && (
                  <div className="border-t border-[#2A2A2A] animate-fade-in">
                    {catSubtasks.length === 0 && addingIn !== meta.name && (
                      <div className="px-4 py-5 text-center">
                        <p className="text-xs text-white/20 italic">
                          No templates yet — add some below
                        </p>
                      </div>
                    )}

                    <div className="divide-y divide-[#222]">
                      {catSubtasks.map(sub => (
                        <div
                          key={sub.id}
                          className="flex items-center gap-3 px-4 py-3.5 hover:bg-white/2 transition-colors"
                        >
                          {/* Toggle */}
                          <button
                            onClick={() => toggleMutation.mutate({ id: sub.id, active: !sub.active })}
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                              sub.active ? 'border-transparent' : 'border-[#555]'
                            }`}
                            style={sub.active ? { backgroundColor: meta.color, borderColor: meta.color } : {}}
                          >
                            {sub.active && (
                              <svg
                                width="8"
                                height="6"
                                viewBox="0 0 8 6"
                                fill="none"
                                className="text-white"
                              >
                                <path
                                  d="M1 3L3 5L7 1"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            )}
                          </button>

                          <span
                            className={`flex-1 text-sm font-medium transition-all ${
                              sub.active ? 'text-white' : 'text-white/30 line-through'
                            }`}
                          >
                            {sub.title}
                          </span>

                          <button
                            onClick={() => deleteMutation.mutate(sub.id)}
                            className="p-1.5 rounded-lg hover:bg-red-500/20 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 size={13} className="text-white/30 hover:text-red-400" />
                          </button>
                        </div>
                      ))}

                      {/* Inline add */}
                      {addingIn === meta.name && (
                        <div className="flex items-center gap-2 px-4 py-3 border-t border-[#222]">
                          <div
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ backgroundColor: meta.color }}
                          />
                          <input
                            autoFocus
                            type="text"
                            placeholder="Template title…"
                            value={newTitle}
                            onChange={e => setNewTitle(e.target.value)}
                            onKeyDown={e => handleKeyDown(e, meta.name)}
                            className="flex-1 bg-transparent text-sm text-white placeholder-white/20 outline-none"
                            maxLength={100}
                          />
                          <button
                            onClick={() => handleAdd(meta.name)}
                            disabled={!newTitle.trim() || createMutation.isPending}
                            className="text-xs font-semibold px-3 py-1 rounded-lg transition-colors disabled:opacity-30"
                            style={{ backgroundColor: `${meta.color}22`, color: meta.color }}
                          >
                            {createMutation.isPending ? '…' : 'Add'}
                          </button>
                          <button
                            onClick={() => { setAddingIn(null); setNewTitle('') }}
                            className="text-xs text-white/30 hover:text-white/60 px-1"
                          >
                            ✕
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Add button */}
                    {addingIn !== meta.name && (
                      <button
                        onClick={() => { setAddingIn(meta.name); setNewTitle('') }}
                        className="w-full flex items-center gap-2 px-4 py-3 text-left border-t border-[#2A2A2A] hover:bg-white/3 transition-colors"
                      >
                        <Plus size={14} className="text-white/25" />
                        <span className="text-sm text-white/25">New subtask template</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
