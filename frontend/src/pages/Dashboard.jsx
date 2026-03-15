import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Brain, ChevronRight, Calendar, Activity, Sparkles, Heart, Droplets, Zap } from 'lucide-react'
import { healthApi, agentApi } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { RiskScoreCard } from '../components/dashboard/RiskScoreCard'
import { HealthTrendChart } from '../components/dashboard/HealthTrendChart'
import { AlertBanner } from '../components/dashboard/AlertBanner'
import { RiskFactorChart } from '../components/dashboard/RiskFactorChart'
import { StatsBar } from '../components/dashboard/StatsBar'
import { DashboardSkeleton } from '../components/ui/Skeleton'

const VITALS = [
  { key: 'blood_glucose',            label: 'Blood Glucose',   unit: 'mg/dL', icon: Droplets, warn: v => v > 125, note: v => v > 125 ? 'Elevated' : v > 100 ? 'Borderline' : 'Normal' },
  { key: 'blood_pressure_systolic',  label: 'Systolic BP',     unit: 'mmHg',  icon: Heart,    warn: v => v > 130, note: v => v >= 140 ? 'Stage 2 HTN' : v >= 130 ? 'Stage 1 HTN' : 'Normal' },
  { key: 'heart_rate',               label: 'Heart Rate',      unit: 'bpm',   icon: Activity, warn: v => v > 100 || v < 55, note: v => v > 100 ? 'Elevated' : v < 60 ? 'Low' : 'Normal' },
  { key: 'bmi',                      label: 'BMI',             unit: '',      icon: Zap,      warn: v => v > 30 || v < 18.5, note: v => v >= 30 ? 'Obese' : v >= 25 ? 'Overweight' : v < 18.5 ? 'Underweight' : 'Healthy' },
]

export default function Dashboard() {
  const { user } = useAuth()
  const [latest, setLatest] = useState(null)
  const [history, setHistory] = useState([])
  const [trends, setTrends] = useState([])
  const [alert, setAlert] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      healthApi.latest().catch(() => null),
      healthApi.history(30).catch(() => ({ data: [] })),
      healthApi.trends(14).catch(() => ({ data: [] })),
      agentApi.latestAnalysis().catch(() => null),
    ]).then(([latestRes, historyRes, trendsRes, analysisRes]) => {
      setLatest(latestRes?.data ?? null)
      setHistory(historyRes?.data ?? [])
      setTrends(trendsRes?.data ?? [])
      if (analysisRes?.data?.alert) setAlert(analysisRes.data.alert)
    }).finally(() => setLoading(false))
  }, [])

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  if (loading) return <DashboardSkeleton />

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6 pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {latest
              ? `Last check-in: ${new Date(latest.recorded_at).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}`
              : 'No check-ins yet — start your health journey below.'}
          </p>
        </div>
        <Link to="/checkin" className="btn-primary text-sm hidden sm:flex items-center gap-2">
          <ClipboardList className="w-4 h-4" />
          Check In
        </Link>
      </div>

      {/* Alert */}
      {alert && (
        <AlertBanner
          level={alert.alert_level}
          message={alert.alert_message}
          actionRequired={alert.action_required}
        />
      )}

      {/* No data state */}
      {!latest && (
        <div className="p-12 text-center rounded-2xl" style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: 'rgba(6,182,212,0.10)', border: '1px solid rgba(6,182,212,0.2)' }}>
            <Activity className="w-8 h-8 text-aegis-400" />
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">No health data yet</h2>
          <p className="text-slate-400 text-sm mb-6 max-w-sm mx-auto">
            Complete your first health check-in to see your risk scores and get AI-powered insights tailored to you.
          </p>
          <Link to="/checkin" className="btn-primary inline-flex items-center gap-2">
            <ClipboardList className="w-4 h-4" />
            Start First Check-In
          </Link>
        </div>
      )}

      {latest && (
        <>
          {/* Stats Bar */}
          <StatsBar latest={latest} history={history} />

          {/* Risk Scores */}
          <div>
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-3">
              Disease Risk Scores
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { type: 'overall',      score: latest.overall_risk      ?? 0 },
                { type: 'diabetes',     score: latest.diabetes_risk     ?? 0 },
                { type: 'heart',        score: latest.heart_risk        ?? 0 },
                { type: 'hypertension', score: latest.hypertension_risk ?? 0 },
              ].map(({ type, score }) => (
                <RiskScoreCard key={type} type={type} score={score} />
              ))}
            </div>
          </div>

          {/* Vitals + Risk Radar */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Vitals */}
            <div className="p-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-4">
                Latest Vitals
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {VITALS.map(({ key, label, unit, icon: Icon, warn, note }) => {
                  const val = latest[key]
                  const isWarn = val && warn(val)
                  return (
                    <div
                      key={key}
                      className="rounded-xl p-4"
                      style={isWarn
                        ? { background: 'rgba(251,146,60,0.06)', border: '1px solid rgba(251,146,60,0.2)' }
                        : { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }
                      }
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className={`w-3.5 h-3.5 ${isWarn ? 'text-orange-400' : 'text-slate-500'}`} />
                        <p className="text-xs text-slate-500">{label}</p>
                      </div>
                      <p className={`text-2xl font-bold ${isWarn ? 'text-orange-400' : 'text-white'}`}>
                        {val != null ? (Number.isInteger(val) ? val : val.toFixed(1)) : '—'}
                        {unit && <span className="text-xs text-slate-500 font-normal ml-1">{unit}</span>}
                      </p>
                      {val != null && (
                        <p className={`text-xs mt-1 ${isWarn ? 'text-orange-400' : 'text-emerald-400'}`}>
                          {note(val)}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Risk Radar */}
            <div className="p-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)' }}>
              <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2">
                Risk Factor Breakdown
              </h2>
              <p className="text-xs text-slate-600 mb-3">Which lifestyle factors are contributing most to your risk</p>
              <RiskFactorChart record={latest} />
            </div>
          </div>

          {/* Trend Chart */}
          <div className="p-6 rounded-2xl" style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
                  Risk Score Trajectory
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">Track how your risk changes over time</p>
              </div>
              <div className="flex items-center gap-1 text-slate-500 text-xs">
                <Calendar className="w-3 h-3" />
                <span>Last {trends.length} check-ins</span>
              </div>
            </div>
            <HealthTrendChart data={trends} />
          </div>
        </>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[
          {
            to: '/insights',
            icon: Brain,
            glowColor: '#8b5cf6',
            iconStyle: { background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.25)' },
            iconColor: 'text-violet-400',
            title: 'Run AI Analysis',
            desc: '4 specialized agents analyze your data',
          },
          {
            to: '/plan',
            icon: Sparkles,
            glowColor: '#06b6d4',
            iconStyle: { background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.25)' },
            iconColor: 'text-aegis-400',
            title: 'My Prevention Plan',
            desc: 'View your 30-day evidence-based plan',
          },
        ].map(({ to, icon: Icon, glowColor, iconStyle, iconColor, title, desc }) => (
          <Link
            key={to} to={to}
            className="p-5 rounded-2xl flex items-center justify-between group transition-all duration-200"
            style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)' }}
            onMouseEnter={e => e.currentTarget.style.border = `1px solid ${glowColor}30`}
            onMouseLeave={e => e.currentTarget.style.border = '1px solid rgba(255,255,255,0.07)'}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={iconStyle}>
                <Icon className={`w-5 h-5 ${iconColor}`} />
              </div>
              <div>
                <p className="font-medium text-white text-sm">{title}</p>
                <p className="text-xs text-slate-400">{desc}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </Link>
        ))}
      </div>
    </div>
  )
}
