import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Salad, Dumbbell, Moon, Heart, Stethoscope, Target, Calendar, Sparkles, ChevronRight } from 'lucide-react'
import { agentApi } from '../lib/api'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import { AlertBanner } from '../components/dashboard/AlertBanner'
import { ActionItem } from '../components/dashboard/InterventionCard'
import { Badge } from '../components/ui/Badge'

const SECTIONS = [
  { key: 'diet_actions',     icon: Salad,       title: 'Diet & Nutrition',    color: '#34d399' },
  { key: 'exercise_actions', icon: Dumbbell,    title: 'Exercise & Movement', color: '#22d3ee' },
  { key: 'sleep_actions',    icon: Moon,        title: 'Sleep & Recovery',    color: '#a78bfa' },
  { key: 'stress_actions',   icon: Heart,       title: 'Stress Management',   color: '#f9a8d4' },
  { key: 'medical_actions',  icon: Stethoscope, title: 'Medical Actions',     color: '#fb923c' },
]

export default function Plan() {
  const [plan, setPlan] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    agentApi.getPlan()
      .then(r => setPlan(r.data))
      .catch(err => setError(err.response?.status === 404 ? 'no_plan' : 'Failed to load.'))
      .finally(() => setLoading(false))
  }, [])

  const glass = {
    background: 'rgba(255,255,255,0.03)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: 16,
  }

  if (loading) return <div className="flex justify-center h-64 items-center"><LoadingSpinner size="lg" /></div>

  if (error === 'no_plan') return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
        style={{ background: 'rgba(6,182,212,0.10)', border: '1px solid rgba(6,182,212,0.2)' }}>
        <Sparkles size={28} className="text-aegis-400" />
      </div>
      <h2 className="text-xl font-bold text-white mb-2">No prevention plan yet</h2>
      <p className="text-slate-400 text-sm mb-6">Complete a check-in then run AI Analysis to generate your personalized 30-day plan.</p>
      <Link to="/checkin" className="btn-primary inline-flex items-center gap-2">Start Check-In <ChevronRight size={15} /></Link>
    </div>
  )

  if (error) return <p className="text-red-400 text-sm p-8">{error}</p>

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-5 pb-24 md:pb-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-white">My Prevention Plan</h1>
        <p className="text-slate-500 text-sm mt-1">
          30-day action plan · Generated {new Date(plan.created_at).toLocaleDateString('en-US',{month:'long',day:'numeric'})}
        </p>
      </div>

      {plan.alert_level && plan.alert_message && (
        <AlertBanner level={plan.alert_level} message={plan.alert_message} />
      )}

      {/* Summary hero */}
      <div
        className="p-6 rounded-2xl"
        style={{ background: 'linear-gradient(135deg, rgba(6,182,212,0.08) 0%, rgba(139,92,246,0.06) 100%)', border: '1px solid rgba(6,182,212,0.15)' }}
      >
        <div className="flex items-start gap-4">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.25)' }}>
            <Target size={18} className="text-aegis-400" />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <p className="text-sm font-semibold text-white">Plan Summary</p>
              {plan.priority_focus && <Badge variant="blue">{plan.priority_focus}</Badge>}
            </div>
            <p className="text-sm text-slate-300 leading-relaxed">{plan.summary}</p>
          </div>
        </div>
      </div>

      {/* Weekly goals */}
      {plan.weekly_goals?.length > 0 && (
        <div style={glass} className="p-5">
          <div className="flex items-center gap-2 mb-4">
            <Calendar size={15} className="text-aegis-400" />
            <h2 className="text-sm font-semibold text-white">4-Week Goals</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {plan.weekly_goals.map(g => (
              <div key={g.week}
                className="rounded-xl p-4"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs font-bold text-aegis-400 mb-1">Week {g.week}</p>
                <p className="text-sm text-slate-200 font-medium leading-snug">{g.goal}</p>
                <p className="text-xs text-slate-600 mt-1.5">📏 {g.metric}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action sections */}
      {SECTIONS.map(({ key, icon: Icon, title, color }) => {
        const actions = plan[key]
        if (!actions?.length) return null
        return (
          <div key={key} style={glass} className="p-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `${color}18`, border: `1px solid ${color}30` }}>
                <Icon size={15} style={{ color }} />
              </div>
              <h2 className="text-sm font-semibold text-white flex-1">{title}</h2>
              <Badge variant="slate">{actions.length}</Badge>
            </div>
            {actions.map((item, i) => <ActionItem key={i} {...item} />)}
          </div>
        )
      })}

      <p className="text-center text-xs text-slate-700 pb-4">
        AI-generated plan for educational purposes only. Always consult a healthcare professional.
      </p>
    </div>
  )
}
