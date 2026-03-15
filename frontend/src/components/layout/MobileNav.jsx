import { Link, useLocation } from 'react-router-dom'
import { Activity, ClipboardList, Brain, Shield } from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard', icon: Activity,     label: 'Home' },
  { to: '/checkin',   icon: ClipboardList, label: 'Check-In' },
  { to: '/insights',  icon: Brain,         label: 'Insights' },
  { to: '/plan',      icon: Shield,        label: 'Plan' },
]

export function MobileNav() {
  const location = useLocation()

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 md:hidden"
      style={{
        background: 'rgba(7, 12, 20, 0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderTop: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <div className="grid grid-cols-4 px-2">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
          const active = location.pathname === to
          return (
            <Link
              key={to}
              to={to}
              className="flex flex-col items-center gap-1 py-3 transition-all duration-150 rounded-xl mx-0.5 my-1"
              style={active ? { color: '#22d3ee' } : { color: '#475569' }}
            >
              <Icon size={20} />
              <span className="text-[10px] font-medium">{label}</span>
              {active && (
                <span
                  className="absolute bottom-2 w-1 h-1 rounded-full"
                  style={{ background: '#22d3ee', boxShadow: '0 0 6px #22d3ee' }}
                />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
