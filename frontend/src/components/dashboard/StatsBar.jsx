import { TrendingDown, TrendingUp, Minus, Activity, CheckCircle } from 'lucide-react'

function StatItem({ label, value, unit, trend, trendLabel, color = 'text-white' }) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus
  const trendColor = trend === 'down' ? 'text-emerald-400' : trend === 'up' ? 'text-red-400' : 'text-slate-400'

  return (
    <div className="flex flex-col gap-0.5">
      <p className="text-xs text-slate-500">{label}</p>
      <div className="flex items-baseline gap-1">
        <span className={`text-2xl font-bold ${color}`}>{value ?? '—'}</span>
        {unit && <span className="text-xs text-slate-500">{unit}</span>}
      </div>
      {trendLabel && (
        <div className={`flex items-center gap-1 text-xs ${trendColor}`}>
          <TrendIcon className="w-3 h-3" />
          {trendLabel}
        </div>
      )}
    </div>
  )
}

export function StatsBar({ latest, history }) {
  const prev = history?.[1]

  const riskTrend = latest?.overall_risk && prev?.overall_risk
    ? latest.overall_risk < prev.overall_risk ? 'down'
    : latest.overall_risk > prev.overall_risk ? 'up' : 'stable'
    : undefined

  const riskChange = latest?.overall_risk && prev?.overall_risk
    ? Math.abs(Math.round((latest.overall_risk - prev.overall_risk) * 100))
    : null

  const streak = history?.filter(r => (r.physical_activity_days || 0) >= 3).length || 0

  return (
    <div className="card p-5">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 divide-x divide-slate-800">
        <StatItem
          label="Overall Risk"
          value={latest ? `${Math.round((latest.overall_risk || 0) * 100)}%` : null}
          trend={riskTrend}
          trendLabel={riskChange != null ? `${riskChange}% vs last` : undefined}
          color={latest?.overall_risk > 0.5 ? 'text-orange-400' : 'text-emerald-400'}
        />
        <div className="pl-6">
          <StatItem
            label="Avg Blood Glucose"
            value={latest?.blood_glucose ? Math.round(latest.blood_glucose) : null}
            unit="mg/dL"
            color={latest?.blood_glucose > 125 ? 'text-orange-400' : 'text-white'}
          />
        </div>
        <div className="pl-6">
          <StatItem
            label="Check-Ins"
            value={history?.length ?? 0}
            unit="total"
          />
        </div>
        <div className="pl-6">
          <StatItem
            label="Active Days Streak"
            value={streak}
            unit="check-ins ≥3 active"
            color={streak > 5 ? 'text-emerald-400' : 'text-white'}
          />
        </div>
      </div>
    </div>
  )
}
