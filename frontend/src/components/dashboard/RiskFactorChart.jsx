import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  ResponsiveContainer, Tooltip,
} from 'recharts'

const FACTOR_LABELS = {
  blood_glucose:            'Blood Sugar',
  blood_pressure_systolic:  'Blood Pressure',
  bmi:                      'BMI',
  physical_activity_days:   'Activity',
  sleep_hours:              'Sleep',
  stress_level:             'Stress',
  diet_quality:             'Diet',
  heart_rate:               'Heart Rate',
}

// Normalize each metric to 0–100 risk contribution (higher = worse)
function normalizeRiskContribution(record) {
  const factors = []

  if (record.blood_glucose != null) {
    // 70-100 = good, 100-125 = borderline, >126 = high risk
    const score = Math.min(100, Math.max(0, ((record.blood_glucose - 70) / 160) * 100))
    factors.push({ factor: 'Blood Sugar', score: Math.round(score) })
  }
  if (record.blood_pressure_systolic != null) {
    // 90-120 = good, 130-139 = elevated, 140+ = high
    const score = Math.min(100, Math.max(0, ((record.blood_pressure_systolic - 90) / 110) * 100))
    factors.push({ factor: 'Blood Pressure', score: Math.round(score) })
  }
  if (record.bmi != null) {
    // 18.5-24.9 = normal, 25-29 = overweight, 30+ = obese
    const score = Math.min(100, Math.max(0, ((record.bmi - 18) / 22) * 100))
    factors.push({ factor: 'BMI', score: Math.round(score) })
  }
  if (record.physical_activity_days != null) {
    // More activity = lower risk — invert
    const score = Math.round(((7 - record.physical_activity_days) / 7) * 100)
    factors.push({ factor: 'Inactivity', score: Math.max(0, score) })
  }
  if (record.sleep_hours != null) {
    // Ideal is 7-9; less or more = worse
    const deviation = Math.abs(record.sleep_hours - 8)
    const score = Math.min(100, Math.round(deviation * 20))
    factors.push({ factor: 'Poor Sleep', score })
  }
  if (record.stress_level != null) {
    // Higher stress = higher risk
    factors.push({ factor: 'Stress', score: Math.round((record.stress_level / 10) * 100) })
  }
  if (record.diet_quality != null) {
    // Poor diet = higher risk — invert
    factors.push({ factor: 'Poor Diet', score: Math.round(((10 - record.diet_quality) / 9) * 100) })
  }

  return factors
}

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs">
      <span className="text-white font-medium">{payload[0].payload.factor}: </span>
      <span className="text-aegis-400">{payload[0].value}% risk contribution</span>
    </div>
  )
}

export function RiskFactorChart({ record }) {
  if (!record) return null
  const data = normalizeRiskContribution(record)
  if (data.length < 3) return null

  return (
    <ResponsiveContainer width="100%" height={220}>
      <RadarChart data={data}>
        <PolarGrid stroke="#1e293b" />
        <PolarAngleAxis
          dataKey="factor"
          tick={{ fill: '#64748b', fontSize: 10 }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Radar
          name="Risk"
          dataKey="score"
          stroke="#0ea5e9"
          fill="#0ea5e9"
          fillOpacity={0.15}
          strokeWidth={2}
        />
      </RadarChart>
    </ResponsiveContainer>
  )
}
