const VARIANTS = {
  green:  { bg: 'rgba(16,185,129,0.12)',  color: '#34d399', border: 'rgba(16,185,129,0.25)' },
  yellow: { bg: 'rgba(251,191,36,0.12)',  color: '#fbbf24', border: 'rgba(251,191,36,0.25)' },
  orange: { bg: 'rgba(251,146,60,0.12)', color: '#fb923c', border: 'rgba(251,146,60,0.25)' },
  red:    { bg: 'rgba(248,113,113,0.12)', color: '#f87171', border: 'rgba(248,113,113,0.25)' },
  blue:   { bg: 'rgba(6,182,212,0.12)',   color: '#22d3ee', border: 'rgba(6,182,212,0.25)'  },
  violet: { bg: 'rgba(139,92,246,0.12)',  color: '#a78bfa', border: 'rgba(139,92,246,0.25)' },
  slate:  { bg: 'rgba(255,255,255,0.06)', color: '#94a3b8', border: 'rgba(255,255,255,0.10)' },
}

export function Badge({ children, variant = 'slate', className = '' }) {
  const { bg, color, border } = VARIANTS[variant] || VARIANTS.slate
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${className}`}
      style={{ background: bg, color, border: `1px solid ${border}` }}
    >
      {children}
    </span>
  )
}

export function RiskBadge({ level }) {
  const map = {
    low:      { variant: 'green',  label: 'Low' },
    moderate: { variant: 'yellow', label: 'Moderate' },
    high:     { variant: 'orange', label: 'High' },
    critical: { variant: 'red',    label: 'Critical' },
  }
  const { variant, label } = map[level] || map.low
  return <Badge variant={variant}>{label}</Badge>
}
