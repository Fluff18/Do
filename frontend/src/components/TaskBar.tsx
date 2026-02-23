import { useState, useRef } from 'react'
import { Trash2, Check, Pencil } from 'lucide-react'
import type { Task } from '../types'

interface Props {
  task: Task
  color: string
  onToggle: () => void
  onDelete: () => void
  onRename: (newTitle: string) => void
  disabled?: boolean
}

export default function TaskBar({ task, color, onToggle, onDelete, onRename, disabled }: Props) {
  const [editing, setEditing] = useState(false)
  const [editValue, setEditValue] = useState(task.title)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleEditStart = (e: React.MouseEvent) => {
    e.stopPropagation()
    setEditValue(task.title)
    setEditing(true)
    setTimeout(() => inputRef.current?.focus(), 0)
  }

  const handleEditCommit = () => {
    const trimmed = editValue.trim()
    if (trimmed && trimmed !== task.title) {
      onRename(trimmed)
    }
    setEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleEditCommit()
    if (e.key === 'Escape') {
      setEditValue(task.title)
      setEditing(false)
    }
  }

  return (
    <div
      className={`group flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 ${
        task.completed ? 'opacity-50' : 'opacity-100'
      } ${disabled ? 'pointer-events-none' : ''}`}
      style={{ backgroundColor: '#252525' }}
    >
      {/* Checkbox */}
      <button
        onClick={onToggle}
        className="flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200"
        style={{
          borderColor: task.completed ? color : '#555555',
          backgroundColor: task.completed ? color : 'transparent',
        }}
        aria-label={task.completed ? 'Mark incomplete' : 'Mark complete'}
      >
        {task.completed && <Check size={12} strokeWidth={3} className="text-white" />}
      </button>

      {/* Title */}
      <div className="flex-1 min-w-0">
        {editing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={e => setEditValue(e.target.value)}
            onBlur={handleEditCommit}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent text-sm font-medium text-white outline-none border-b border-white/30 pb-0.5"
            maxLength={100}
          />
        ) : (
          <span
            className={`text-sm font-medium block truncate transition-all duration-200 ${
              task.completed ? 'line-through text-white/40' : 'text-white'
            }`}
          >
            {task.title}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
        <button
          onClick={handleEditStart}
          className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
          aria-label="Edit task"
        >
          <Pencil size={14} className="text-white/40" />
        </button>
        <button
          onClick={e => { e.stopPropagation(); onDelete() }}
          className="p-1.5 rounded-lg hover:bg-red-500/20 transition-colors"
          aria-label="Delete task"
        >
          <Trash2 size={14} className="text-white/40 hover:text-red-400" />
        </button>
      </div>
    </div>
  )
}
