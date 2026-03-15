import { useState } from 'react'
import { User, Save, CheckCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { authApi } from '../lib/api'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

export default function Profile() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    name:                     user?.name ?? '',
    age:                      user?.age ?? '',
    sex:                      user?.sex ?? '',
    height_cm:                user?.height_cm ?? '',
    weight_kg:                user?.weight_kg ?? '',
    family_history_diabetes:  user?.family_history_diabetes ?? false,
    family_history_heart:     user?.family_history_heart ?? false,
  })
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const set = (field) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm(prev => ({ ...prev, [field]: value }))
    setSaved(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.updateMe({
        name: form.name || undefined,
        age: form.age ? parseInt(form.age) : undefined,
        sex: form.sex || undefined,
        height_cm: form.height_cm ? parseFloat(form.height_cm) : undefined,
        weight_kg: form.weight_kg ? parseFloat(form.weight_kg) : undefined,
        family_history_diabetes: form.family_history_diabetes,
        family_history_heart: form.family_history_heart,
      })
      setSaved(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const bmi = form.height_cm && form.weight_kg
    ? (parseFloat(form.weight_kg) / (parseFloat(form.height_cm) / 100) ** 2).toFixed(1)
    : null

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6 pb-24 md:pb-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
          style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.25)' }}>
          <User className="w-6 h-6 text-aegis-400" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">Profile & Settings</h1>
          <p className="text-slate-400 text-sm">{user?.email}</p>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3">
          {error}
        </div>
      )}

      {saved && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
          <CheckCircle className="w-4 h-4" />
          Profile updated successfully.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="p-6 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <h2 className="text-sm font-semibold text-white">Personal Information</h2>

          <div>
            <label className="label">Full Name</label>
            <input className="input" type="text" value={form.name} onChange={set('name')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Age</label>
              <input className="input" type="number" value={form.age} onChange={set('age')} min="18" max="100" placeholder="e.g. 35" />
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

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Height (cm)</label>
              <input className="input" type="number" value={form.height_cm} onChange={set('height_cm')} placeholder="e.g. 170" />
            </div>
            <div>
              <label className="label">Weight (kg)</label>
              <input className="input" type="number" value={form.weight_kg} onChange={set('weight_kg')} placeholder="e.g. 70" />
            </div>
          </div>

          {bmi && (
            <div className="rounded-xl p-4 flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <span className="text-sm text-slate-400">Calculated BMI</span>
              <div className="text-right">
                <span className={`text-xl font-bold ${parseFloat(bmi) >= 30 ? 'text-orange-400' : parseFloat(bmi) >= 25 ? 'text-yellow-400' : 'text-emerald-400'}`}>
                  {bmi}
                </span>
                <p className="text-xs text-slate-500">
                  {parseFloat(bmi) >= 30 ? 'Obese' : parseFloat(bmi) >= 25 ? 'Overweight' : parseFloat(bmi) < 18.5 ? 'Underweight' : 'Healthy weight'}
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="p-6 rounded-2xl space-y-4" style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <h2 className="text-sm font-semibold text-white">Family Medical History</h2>
          <p className="text-xs text-slate-500">Family history significantly impacts your disease risk predictions.</p>

          <div className="space-y-3">
            {[
              { name: 'family_history_diabetes', label: 'Family history of diabetes', desc: 'Parent, sibling, or grandparent with type 2 diabetes' },
              { name: 'family_history_heart',    label: 'Family history of heart disease', desc: 'Parent or sibling with early-onset cardiovascular disease' },
            ].map(({ name, label, desc }) => (
              <label key={name} className="flex items-start gap-3 p-4 rounded-xl cursor-pointer transition-all duration-150"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <input
                  type="checkbox"
                  name={name}
                  checked={form[name]}
                  onChange={set(name)}
                  className="w-4 h-4 mt-0.5 rounded accent-aegis-500"
                />
                <div>
                  <p className="text-sm text-white font-medium">{label}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2" disabled={loading}>
          {loading ? <LoadingSpinner size="sm" /> : <Save className="w-4 h-4" />}
          {loading ? 'Saving...' : 'Save Profile'}
        </button>
      </form>

      <div className="p-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
        <p className="text-xs text-slate-500 text-center">
          Your data is stored locally and never shared. Aegis Health AI is for educational purposes only
          and does not replace professional medical advice.
        </p>
      </div>
    </div>
  )
}
