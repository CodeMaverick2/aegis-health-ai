import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend,
} from 'recharts'

const SERIES = [
  { key: 'overall_risk',      name: 'Overall',     color: '#06b6d4' },
  { key: 'diabetes_risk',     name: 'Diabetes',    color: '#a78bfa' },
  { key: 'heart_risk',        name: 'Heart',       color: '#f87171' },
  { key: 'hypertension_risk', name: 'Hypertension',color: '#fbbf24' },
]

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: 'rgba(13,27,42,0.92)',
      backdropFilter: 'blur(16px)',
      border: '1px solid rgba(255,255,255,0.10)',
      borderRadius: 12,
      padding: '10px 14px',
    }}>
      <p className="text-slate-400 text-xs mb-2">{label}</p>
      {payload.map(e => (
        <div key={e.name} className="flex items-center gap-2 text-xs mb-0.5">
          <div className="w-2 h-2 rounded-full" style={{ background: e.color }} />
          <span className="text-slate-400">{e.name}:</span>
          <span className="text-white font-semibold">{Math.round(e.value * 100)}%</span>
        </div>
      ))}
    </div>
  )
}

const CustomDot = ({ cx, cy, stroke }) => (
  <circle cx={cx} cy={cy} r={3} fill={stroke} stroke="rgba(7,12,20,0.8)" strokeWidth={2} />
)

export function HealthTrendChart({ data }) {
  if (!data?.length) {
    return (
      <div className="flex items-center justify-center h-52 text-slate-600 text-sm">
        Complete more check-ins to see your health trends.
      </div>
    )
  }

  const formatted = data.map(d => ({
    ...d,
    date: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
  }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={formatted} margin={{ top: 8, right: 8, left: -24, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
        <XAxis
          dataKey="date"
          tick={{ fill: '#475569', fontSize: 11 }}
          axisLine={false} tickLine={false}
        />
        <YAxis
          tickFormatter={v => `${Math.round(v * 100)}%`}
          tick={{ fill: '#475569', fontSize: 11 }}
          axisLine={false} tickLine={false}
          domain={[0, 1]}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          formatter={v => <span style={{ color: '#64748b', fontSize: 11 }}>{v}</span>}
          iconType="circle" iconSize={7}
        />
        {SERIES.map(({ key, name, color }) => (
          <Line
            key={key} type="monotone" dataKey={key} name={name}
            stroke={color} strokeWidth={2}
            dot={<CustomDot />} activeDot={{ r: 5, strokeWidth: 0 }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}
