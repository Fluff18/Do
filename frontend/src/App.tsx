import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AppProvider } from './context/AppContext'
import BottomNav from './components/BottomNav'
import HomePage from './pages/HomePage'
import WeekPage from './pages/WeekPage'
import StatsPage from './pages/StatsPage'
import ManagePage from './pages/ManagePage'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppProvider>
        <BrowserRouter>
          <div className="max-w-lg mx-auto relative">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/week" element={<WeekPage />} />
              <Route path="/stats" element={<StatsPage />} />
              <Route path="/manage" element={<ManagePage />} />
            </Routes>
            <BottomNav />
          </div>
        </BrowserRouter>
      </AppProvider>
    </QueryClientProvider>
  )
}
