import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { getISOWeek, addWeeks } from '../types'
import type { User } from '../types'

interface AppState {
  selectedUser: User | null
  setSelectedUser: (user: User | null) => void
  currentWeek: number
  currentYear: number
  setWeek: (week: number, year: number) => void
  goToPrevWeek: () => void
  goToNextWeek: () => void
  isCurrentWeek: boolean
}

const AppContext = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [selectedUser, setSelectedUserState] = useState<User | null>(null)
  const { week: todayWeek, year: todayYear } = getISOWeek(new Date())
  const [currentWeek, setCurrentWeek] = useState(todayWeek)
  const [currentYear, setCurrentYear] = useState(todayYear)

  // Persist selected user id in localStorage
  useEffect(() => {
    const stored = localStorage.getItem('do_selected_user')
    if (stored) {
      try {
        setSelectedUserState(JSON.parse(stored) as User)
      } catch {
        localStorage.removeItem('do_selected_user')
      }
    }
  }, [])

  const setSelectedUser = useCallback((user: User | null) => {
    setSelectedUserState(user)
    if (user) {
      localStorage.setItem('do_selected_user', JSON.stringify(user))
    } else {
      localStorage.removeItem('do_selected_user')
    }
  }, [])

  const setWeek = useCallback((week: number, year: number) => {
    setCurrentWeek(week)
    setCurrentYear(year)
  }, [])

  const goToPrevWeek = useCallback(() => {
    const next = addWeeks(currentWeek, currentYear, -1)
    setCurrentWeek(next.week)
    setCurrentYear(next.year)
  }, [currentWeek, currentYear])

  const goToNextWeek = useCallback(() => {
    const next = addWeeks(currentWeek, currentYear, 1)
    setCurrentWeek(next.week)
    setCurrentYear(next.year)
  }, [currentWeek, currentYear])

  const isCurrentWeek = currentWeek === todayWeek && currentYear === todayYear

  return (
    <AppContext.Provider
      value={{
        selectedUser,
        setSelectedUser,
        currentWeek,
        currentYear,
        setWeek,
        goToPrevWeek,
        goToNextWeek,
        isCurrentWeek,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp(): AppState {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
