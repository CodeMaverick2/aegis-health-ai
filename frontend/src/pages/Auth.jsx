import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Shield, Eye, EyeOff, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { GlassBackground } from '../components/layout/GlassBackground'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({
    email: '', password: '', name: '',
    age: '', sex: '', height_cm: '', weight_kg: '',
    family_history_diabetes: false, family_history_heart: false,
  })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const set = field => e => {
    setForm(p => ({ ...p, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
    setError('')
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
      } else {
        await register({
          email: form.email, password: form.password, name: form.name,
          age: form.age ? +form.age : undefined,
          sex: form.sex || undefined,
          height_cm: form.height_cm ? +form.height_cm : undefined,
          weight_kg: form.weight_kg ? +form.weight_kg : undefined,
          family_history_diabetes: form.family_history_diabetes,
          family_history_heart: form.family_history_heart,
        })
      }
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const glassCard = {
    background: 'rgba(255,255,255,0.04)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.09)',
    borderRadius: 20,
    boxShadow: '0 20px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.07)',
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background: '#070c14' }}>
      <GlassBackground />

      <div className="w-full max-w-md animate-fade-up">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: 'linear-gradient(135deg,#0e7490,#06b6d4)', boxShadow: '0 0 30px rgba(6,182,212,0.35)' }}
          >
            <Shield size={26} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Aegis Health AI</h1>
          <p className="text-slate-500 text-sm mt-1">Your proactive health guardian</p>
        </div>

        <div style={glassCard} className="p-7">
          {/* Tabs */}
          <div
            className="flex gap-1 p-1 mb-6 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.04)' }}
          >
            {[['login','Sign In'],['register','Create Account']].map(([m, label]) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError('') }}
                className="flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all duration-200"
                style={mode === m
                  ? { background: 'linear-gradient(135deg,#0891b2,#06b6d4)', color: '#fff', boxShadow: '0 4px 12px rgba(6,182,212,0.3)' }
                  : { color: '#64748b' }
                }
              >{label}</button>
            ))}
          </div>

          {error && (
            <div
              className="text-sm rounded-xl px-4 py-3 mb-4 flex items-center gap-2"
              style={{ background: 'rgba(248,113,113,0.10)', border: '1px solid rgba(248,113,113,0.25)', color: '#f87171' }}
            >{error}</div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="label">Full Name</label>
                <input className="input" type="text" placeholder="Jane Doe" value={form.name} onChange={set('name')} required />
              </div>
            )}

            <div>
              <label className="label">Email</label>
              <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  className="input pr-11"
                  type={showPwd ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={form.password}
                  onChange={set('password')}
                  required minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Age</label>
                    <input className="input" type="number" placeholder="35" value={form.age} onChange={set('age')} min="18" max="100" />
                  </div>
                  <div>
                    <label className="label">Sex</label>
                    <select className="input" value={form.sex} onChange={set('sex')}>
                      <option value="">Prefer not to say</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Height (cm)</label>
                    <input className="input" type="number" placeholder="170" value={form.height_cm} onChange={set('height_cm')} />
                  </div>
                  <div>
                    <label className="label">Weight (kg)</label>
                    <input className="input" type="number" placeholder="70" value={form.weight_kg} onChange={set('weight_kg')} />
                  </div>
                </div>
                <div>
                  <label className="label">Family History</label>
                  <div className="space-y-2">
                    {[
                      ['family_history_diabetes','Family history of diabetes'],
                      ['family_history_heart','Family history of heart disease'],
                    ].map(([k, lbl]) => (
                      <label
                        key={k}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all"
                        style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
                      >
                        <input type="checkbox" checked={form[k]} onChange={set(k)} className="w-4 h-4 rounded accent-cyan-500" />
                        <span className="text-sm text-slate-300">{lbl}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn-primary w-full flex items-center justify-center gap-2 py-3.5 text-sm"
              disabled={loading}
            >
              {loading && <LoadingSpinner size="sm" />}
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>

            {mode === 'login' && (
              <p className="text-center text-xs text-slate-600">
                Demo: <span className="text-slate-400">demo@aegishealth.ai</span> / <span className="text-slate-400">demo1234</span>
              </p>
            )}
          </form>
        </div>

        <div className="flex items-center justify-center mt-5">
          <Link to="/" className="flex items-center gap-1.5 text-slate-600 hover:text-slate-400 text-xs transition-colors">
            <ArrowLeft size={13} /> Back to home
          </Link>
        </div>
        <p className="text-center text-slate-700 text-xs mt-3">Not a substitute for medical advice.</p>
      </div>
    </div>
  )
}
