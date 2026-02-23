import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Plus, User as UserIcon, Loader2 } from 'lucide-react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchUsers, createUser } from '../api/users'
import { useApp } from '../context/AppContext'
import type { User } from '../types'

export default function UserSelector() {
  const { selectedUser, setSelectedUser } = useApp()
  const [open, setOpen] = useState(false)
  const [showCreate, setShowCreate] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const menuRef = useRef<HTMLDivElement>(null)
  const queryClient = useQueryClient()

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
    retry: false,
  })

  const createMutation = useMutation({
    mutationFn: (payload: { name: string; email: string }) => createUser(payload),
    onSuccess: (user: User) => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      setSelectedUser(user)
      setShowCreate(false)
      setOpen(false)
      setName('')
      setEmail('')
    },
  })

  // Auto-select first user when users load and none selected
  useEffect(() => {
    if (!selectedUser && users.length > 0) {
      setSelectedUser(users[0])
    }
  }, [users, selectedUser, setSelectedUser])

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
        setShowCreate(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !email.trim()) return
    createMutation.mutate({ name: name.trim(), email: email.trim() })
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => { setOpen(o => !o); setShowCreate(false) }}
        className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#252525] hover:bg-[#2F2F2F] transition-colors"
      >
        <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
          <UserIcon size={13} className="text-white/60" />
        </div>
        <span className="text-sm font-medium text-white max-w-[120px] truncate">
          {isLoading ? '…' : selectedUser?.name ?? 'Select user'}
        </span>
        <ChevronDown
          size={14}
          className={`text-white/40 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-[#252525] border border-[#333] rounded-2xl shadow-2xl z-50 overflow-hidden animate-fade-in">
          {/* User list */}
          <div className="max-h-48 overflow-y-auto">
            {isLoading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 size={16} className="animate-spin text-white/40" />
              </div>
            ) : users.length === 0 ? (
              <p className="text-xs text-white/30 px-4 py-4 text-center italic">
                No users yet
              </p>
            ) : (
              users.map(u => (
                <button
                  key={u.id}
                  onClick={() => { setSelectedUser(u); setOpen(false) }}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white/5 transition-colors ${
                    selectedUser?.id === u.id ? 'bg-white/5' : ''
                  }`}
                >
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: stringToColor(u.name) }}
                  >
                    {u.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{u.name}</p>
                    <p className="text-xs text-white/30 truncate">{u.email}</p>
                  </div>
                  {selectedUser?.id === u.id && (
                    <div className="w-1.5 h-1.5 rounded-full bg-white/60" />
                  )}
                </button>
              ))
            )}
          </div>

          <div className="border-t border-[#333]">
            {showCreate ? (
              <form onSubmit={handleCreate} className="p-3 space-y-2">
                <input
                  type="text"
                  placeholder="Name"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-[#1A1A1A] text-sm text-white placeholder-white/30 px-3 py-2 rounded-lg border border-[#444] focus:outline-none focus:border-white/30"
                />
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-[#1A1A1A] text-sm text-white placeholder-white/30 px-3 py-2 rounded-lg border border-[#444] focus:outline-none focus:border-white/30"
                />
                {createMutation.isError && (
                  <p className="text-xs text-red-400">
                    {(createMutation.error as Error).message}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={createMutation.isPending}
                    className="flex-1 py-2 rounded-lg bg-white text-black text-xs font-semibold hover:bg-white/90 transition-colors disabled:opacity-50"
                  >
                    {createMutation.isPending ? 'Creating…' : 'Create'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreate(false)}
                    className="px-3 py-2 rounded-lg bg-white/5 text-white/60 text-xs hover:bg-white/10 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => setShowCreate(true)}
                className="w-full flex items-center gap-2 px-4 py-3 text-left hover:bg-white/5 transition-colors"
              >
                <div className="w-7 h-7 rounded-full border border-dashed border-white/20 flex items-center justify-center">
                  <Plus size={13} className="text-white/40" />
                </div>
                <span className="text-sm text-white/40">Add new user</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function stringToColor(str: string): string {
  const colors = ['#22C55E', '#F97316', '#A855F7', '#EF4444', '#3B82F6', '#EC4899', '#14B8A6']
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return colors[Math.abs(hash) % colors.length]
}
