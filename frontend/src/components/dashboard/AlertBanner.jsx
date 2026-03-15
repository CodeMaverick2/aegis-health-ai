import { AlertTriangle, AlertCircle, CheckCircle, Info } from 'lucide-react'

const LEVELS = {
  green:  { Icon: CheckCircle,  bg: 'rgba(16,185,129,0.08)',  border: 'rgba(16,185,129,0.22)', color: '#34d399', label: 'All Clear' },
  yellow: { Icon: Info,         bg: 'rgba(251,191,36,0.08)',  border: 'rgba(251,191,36,0.22)', color: '#fbbf24', label: 'Heads Up' },
  orange: { Icon: AlertTriangle,bg: 'rgba(251,146,60,0.08)', border: 'rgba(251,146,60,0.22)', color: '#fb923c', label: 'Warning' },
  red:    { Icon: AlertCircle,  bg: 'rgba(248,113,113,0.08)', border: 'rgba(248,113,113,0.22)',color: '#f87171', label: 'Urgent' },
}

export function AlertBanner({ level = 'green', message, actionRequired }) {
  const cfg = LEVELS[level] || LEVELS.green
  const { Icon, bg, border, color, label } = cfg

  return (
    <div
      className="flex gap-3 p-4 rounded-2xl animate-fade-up"
      style={{ background: bg, border: `1px solid ${border}`, backdropFilter: 'blur(12px)' }}
    >
      <Icon size={18} style={{ color, flexShrink: 0, marginTop: 1 }} />
      <div>
        <p className="text-sm font-semibold" style={{ color }}>{label}</p>
        <p className="text-sm text-slate-300 mt-0.5 leading-relaxed">{message}</p>
        {actionRequired && (
          <p className="text-xs text-slate-500 mt-1">{actionRequired}</p>
        )}
      </div>
    </div>
  )
}
