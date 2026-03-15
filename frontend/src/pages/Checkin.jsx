import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle, Heart, Droplets, Activity, Moon, Utensils, Cigarette, Wine, Brain } from 'lucide-react'
import { healthApi } from '../lib/api'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'

const INITIAL = {
  blood_pressure_systolic: 120, blood_pressure_diastolic: 80,
  heart_rate: 72, blood_glucose: 95, weight_kg: '',
  physical_activity_days: 3, sleep_hours: 7,
  smoking_status: 'never', alcohol_units_week: 2,
  stress_level: 5, diet_quality: 6,
  chest_discomfort: false, shortness_of_breath: false,
  fatigue: false, dizziness: false, headache: false,
  frequent_urination: false, increased_thirst: false, blurred_vision: false,
}

function GlassSection({ icon: Icon, title, color, children }) {
  return (
    <div
      className="rounded-2xl p-5"
      style={{
        background: 'rgba(255,255,255,0.03)',
        backdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.07)',
      }}
    >
      <div className="flex items-center gap-2.5 mb-5">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: `${color}18`, border: `1px solid ${color}30` }}
        >
          <Icon size={15} style={{ color }} />
        </div>
        <h2 className="text-sm font-semibold text-white">{title}</h2>
      </div>
      {children}
    </div>
  )
}

function SliderField({ label, name, value, onChange, min, max, step = 1, unit, accentColor = '#06b6d4', warn }) {
  const pct = ((value - min) / (max - min)) * 100
  const isWarn = warn && warn(value)
  const col = isWarn ? '#fb923c' : accentColor
  return (
    <div>
      <div className="flex justify-between mb-2">
        <label className="text-xs text-slate-400 font-medium">{label}</label>
        <span className="text-sm font-bold" style={{ color: col }}>{value} {unit}</span>
      </div>
      <div className="relative">
        <input
          type="range" name={name} min={min} max={max} step={step}
          value={value} onChange={onChange}
          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
          style={{
            background: `linear-gradient(to right, ${col} 0%, ${col} ${pct}%, rgba(255,255,255,0.10) ${pct}%, rgba(255,255,255,0.10) 100%)`,
            WebkitAppearance: 'none',
          }}
        />
      </div>
      <div className="flex justify-between text-xs text-slate-700 mt-1">
        <span>{min}</span><span>{max}</span>
      </div>
    </div>
  )
}

function SymptomChip({ name, label, checked, onChange }) {
  return (
    <label
      className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl cursor-pointer transition-all duration-150"
      style={checked
        ? { background: 'rgba(248,113,113,0.12)', border: '1px solid rgba(248,113,113,0.3)', color: '#f87171' }
        : { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', color: '#64748b' }
      }
    >
      <input type="checkbox" name={name} checked={checked} onChange={onChange} className="sr-only" />
      <span className="w-3.5 h-3.5 rounded flex items-center justify-center text-xs"
        style={{ background: checked ? 'rgba(248,113,113,0.3)' : 'rgba(255,255,255,0.07)' }}>
        {checked && '✓'}
      </span>
      <span className="text-xs font-medium">{label}</span>
    </label>
  )
}

export default function Checkin() {
  const [form, setForm] = useState(INITIAL)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleChange = e => {
    const { name, type, value, checked } = e.target
    setForm(p => ({
      ...p,
      [name]: type === 'checkbox' ? checked : type === 'range' || type === 'number' ? Number(value) : value,
    }))
  }

  const handleSubmit = async e => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = { ...form }
      if (!payload.weight_kg) delete payload.weight_kg
      await healthApi.checkin(payload)
      setSuccess(true)
      setTimeout(() => navigate('/insights'), 1600)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to submit. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 animate-fade-up">
      <div
        className="w-20 h-20 rounded-full flex items-center justify-center"
        style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)', boxShadow: '0 0 40px rgba(16,185,129,0.2)' }}
      >
        <CheckCircle size={36} className="text-emerald-400" />
      </div>
      <h2 className="text-xl font-bold text-white">Check-in recorded!</h2>
      <p className="text-slate-400 text-sm">Sending you to AI Analysis...</p>
      <LoadingSpinner />
    </div>
  )

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-white">Daily Health Check-In</h1>
        <p className="text-slate-500 text-sm mt-1">Takes 2 minutes · More data = sharper AI insights</p>
      </div>

      {error && (
        <div className="text-sm rounded-xl px-4 py-3 flex items-center gap-2"
          style={{ background: 'rgba(248,113,113,0.10)', border: '1px solid rgba(248,113,113,0.25)', color: '#f87171' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <GlassSection icon={Heart} title="Vitals" color="#f87171">
          <div className="space-y-5">
            <SliderField label="Systolic Blood Pressure" name="blood_pressure_systolic" value={form.blood_pressure_systolic}
              onChange={handleChange} min={80} max={200} unit="mmHg"
              warn={v => v >= 130} accentColor="#06b6d4" />
            <SliderField label="Diastolic Blood Pressure" name="blood_pressure_diastolic" value={form.blood_pressure_diastolic}
              onChange={handleChange} min={50} max={130} unit="mmHg"
              warn={v => v >= 80} accentColor="#06b6d4" />
            <SliderField label="Resting Heart Rate" name="heart_rate" value={form.heart_rate}
              onChange={handleChange} min={40} max={150} unit="bpm"
              warn={v => v > 100} accentColor="#f87171" />
            <SliderField label="Fasting Blood Glucose" name="blood_glucose" value={form.blood_glucose}
              onChange={handleChange} min={60} max={300} unit="mg/dL"
              warn={v => v > 100} accentColor="#a78bfa" />
            <div>
              <label className="label">Weight (kg) — optional</label>
              <input className="input" type="number" name="weight_kg"
                placeholder="e.g. 75" value={form.weight_kg} onChange={handleChange} min="30" max="250" />
            </div>
          </div>
        </GlassSection>

        <GlassSection icon={Activity} title="Lifestyle" color="#06b6d4">
          <div className="space-y-5">
            <SliderField label="Physical Activity" name="physical_activity_days" value={form.physical_activity_days}
              onChange={handleChange} min={0} max={7} unit="days/week" accentColor="#34d399" />
            <SliderField label="Sleep Duration" name="sleep_hours" value={form.sleep_hours}
              onChange={handleChange} min={3} max={12} step={0.5} unit="hrs" accentColor="#a78bfa"
              warn={v => v < 6 || v > 10} />
            <SliderField label="Stress Level" name="stress_level" value={form.stress_level}
              onChange={handleChange} min={1} max={10} unit="/10" accentColor="#fbbf24"
              warn={v => v >= 7} />
            <SliderField label="Diet Quality" name="diet_quality" value={form.diet_quality}
              onChange={handleChange} min={1} max={10} unit="/10" accentColor="#34d399" />
            <SliderField label="Alcohol Consumption" name="alcohol_units_week" value={form.alcohol_units_week}
              onChange={handleChange} min={0} max={30} unit="units/wk"
              warn={v => v > 14} accentColor="#fb923c" />

            <div>
              <label className="label">Smoking Status</label>
              <div className="grid grid-cols-3 gap-2">
                {[['never','Never'],['former','Former'],['current','Current']].map(([v,l]) => (
                  <label
                    key={v}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl cursor-pointer transition-all text-sm font-medium"
                    style={form.smoking_status === v
                      ? { background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.35)', color: '#22d3ee' }
                      : { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', color: '#64748b' }
                    }
                  >
                    <input type="radio" name="smoking_status" value={v}
                      checked={form.smoking_status === v} onChange={handleChange} className="sr-only" />
                    <Cigarette size={13} />{l}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </GlassSection>

        <GlassSection icon={Brain} title="Symptoms Today" color="#a78bfa">
          <div className="grid grid-cols-2 gap-2">
            {[
              ['chest_discomfort','Chest discomfort'],
              ['shortness_of_breath','Shortness of breath'],
              ['fatigue','Unusual fatigue'],
              ['dizziness','Dizziness'],
              ['headache','Headache'],
              ['frequent_urination','Frequent urination'],
              ['increased_thirst','Increased thirst'],
              ['blurred_vision','Blurred vision'],
            ].map(([k, l]) => (
              <SymptomChip key={k} name={k} label={l} checked={form[k]} onChange={handleChange} />
            ))}
          </div>
        </GlassSection>

        <button
          type="submit"
          className="btn-primary w-full flex items-center justify-center gap-2 py-4 text-base"
          disabled={loading}
        >
          {loading && <LoadingSpinner size="sm" />}
          {loading ? 'Analyzing your health data...' : 'Submit & Calculate Risk Scores'}
        </button>
      </form>
    </div>
  )
}
