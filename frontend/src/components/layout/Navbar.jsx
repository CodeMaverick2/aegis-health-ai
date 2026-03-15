import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Shield, Activity, ClipboardList, Brain, LogOut, Settings } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

const NAV_ITEMS = [
  { to: '/dashboard', icon: Activity,      label: 'Dashboard' },
  { to: '/checkin',   icon: ClipboardList,  label: 'Check-In' },
  { to: '/insights',  icon: Brain,          label: 'AI Insights' },
  { to: '/plan',      icon: Shield,         label: 'My Plan' },
]

export function Navbar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: 'rgba(7, 12, 20, 0.75)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2.5 shrink-0 group">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 group-hover:scale-105"
              style={{ background: 'linear-gradient(135deg, #0891b2, #06b6d4)', boxShadow: '0 0 16px rgba(6,182,212,0.35)' }}
            >
              <Shield className="w-4.5 h-4.5 text-white" size={18} />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="font-bold text-white text-[15px] tracking-tight">Aegis</span>
              <span className="text-aegis-400 text-xs font-medium hidden sm:block opacity-80">Health AI</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-0.5">
            {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
              const active = location.pathname === to
              return (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[13px] font-medium transition-all duration-150"
                  style={
                    active
                      ? { background: 'rgba(6,182,212,0.12)', color: '#22d3ee', boxShadow: 'inset 0 0 0 1px rgba(6,182,212,0.2)' }
                      : { color: '#94a3b8' }
                  }
                  onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#e2e8f0' } }}
                  onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8' } }}
                >
                  <Icon size={14} />
                  {label}
                </Link>
              )
            })}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            <Link
              to="/profile"
              className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] transition-all duration-150"
              style={
                location.pathname === '/profile'
                  ? { background: 'rgba(6,182,212,0.12)', color: '#22d3ee' }
                  : { color: '#64748b' }
              }
              title="Profile & Settings"
            >
              <Settings size={15} />
              <span className="hidden lg:block text-sm font-medium">{user?.name?.split(' ')[0]}</span>
            </Link>

            <button
              onClick={() => { logout(); navigate('/') }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] text-slate-500 transition-all duration-150 hover:text-red-400"
              style={{ ':hover': { background: 'rgba(239,68,68,0.08)' } }}
              title="Sign out"
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
