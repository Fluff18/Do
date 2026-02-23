import { NavLink } from 'react-router-dom'
import { Home, Calendar, BarChart2, SlidersHorizontal } from 'lucide-react'

const tabs = [
  { to: '/', icon: Home, label: 'Home' },
  { to: '/week', icon: Calendar, label: 'Week' },
  { to: '/stats', icon: BarChart2, label: 'Stats' },
  { to: '/manage', icon: SlidersHorizontal, label: 'Manage' },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-50 border-t border-[#333333] bg-[#0F0F0F]/95 backdrop-blur-sm safe-bottom">
      <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
        {tabs.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'text-white'
                  : 'text-[#666666] hover:text-[#A0A0A0]'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`p-1.5 rounded-lg transition-all duration-200 ${
                    isActive ? 'bg-white/10' : ''
                  }`}
                >
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 1.5} />
                </div>
                <span className="text-[10px] font-medium tracking-wide">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
