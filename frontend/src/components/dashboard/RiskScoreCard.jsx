import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

const DISEASE_CONFIG = {
  overall:      { label: 'Overall Risk',   gradient: ['#06b6d4','#0891b2'], glow: 'rgba(6,182,212,0.3)',   track: 'rgba(6,182,212,0.12)'  },
  diabetes:     { label: 'Diabetes',       gradient: ['#a78bfa','#7c3aed'], glow: 'rgba(139,92,246,0.3)',  track: 'rgba(139,92,246,0.12)' },
  heart:        { label: 'Heart Disease',  gradient: ['#f87171','#dc2626'], glow: 'rgba(239,68,68,0.3)',   track: 'rgba(239,68,68,0.12)'  },
  hypertension: { label: 'Hypertension',   gradient: ['#fbbf24','#d97706'], glow: 'rgba(251,191,36,0.3)',  track: 'rgba(251,191,36,0.12)' },
}

function getRiskMeta(score) {
  if (score < 0.25) return { label: 'Low',      color: '#34d399' }
  if (score < 0.50) return { label: 'Moderate', color: '#fbbf24' }
  if (score < 0.70) return { label: 'High',      color: '#fb923c' }
  return               { label: 'Critical',  color: '#f87171' }
}

function CircleProgress({ score, gradient, glow, track, id }) {
  const r = 38
  const circ = 2 * Math.PI * r
  const offset = circ * (1 - score)

  return (
    <div className="relative w-24 h-24">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 88 88">
        <defs>
          <linearGradient id={id} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor={gradient[0]} />
            <stop offset="100%" stopColor={gradient[1]} />
          </linearGradient>
          <filter id={`glow-${id}`}>
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>
        {/* Track */}
        <circle cx="44" cy="44" r={r} fill="none" stroke={track} strokeWidth="7" />
        {/* Progress arc */}
        <circle
          cx="44" cy="44" r={r}
          fill="none"
          stroke={`url(#${id})`}
          strokeWidth="7"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 6px ${glow})` }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xl font-bold text-white tabular-nums">{Math.round(score * 100)}%</span>
      </div>
    </div>
  )
}

export function RiskScoreCard({ type, score, previousScore }) {
  const cfg = DISEASE_CONFIG[type] || DISEASE_CONFIG.overall
  const { label: riskLabel, color: riskColor } = getRiskMeta(score)
  const diff = previousScore != null ? score - previousScore : null
  const TrendIcon = diff == null ? null : diff > 0.01 ? TrendingUp : diff < -0.01 ? TrendingDown : Minus
  const trendColor = diff > 0.01 ? '#f87171' : diff < -0.01 ? '#34d399' : '#64748b'

  return (
    <div
      className="card flex flex-col items-center gap-3 p-5 relative overflow-hidden"
      style={{ background: 'rgba(255,255,255,0.03)' }}
    >
      {/* Subtle top glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${cfg.gradient[0]}55, transparent)` }}
      />

      <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{cfg.label}</p>

      <CircleProgress
        score={score}
        gradient={cfg.gradient}
        glow={cfg.glow}
        track={cfg.track}
        id={`arc-${type}`}
      />

      <div className="text-center space-y-0.5">
        <p className="text-sm font-bold" style={{ color: riskColor }}>{riskLabel}</p>
        {TrendIcon && diff != null && (
          <div className="flex items-center justify-center gap-1 text-xs" style={{ color: trendColor }}>
            <TrendIcon size={11} />
            <span>{Math.abs(Math.round(diff * 100))}%</span>
          </div>
        )}
      </div>
    </div>
  )
}
