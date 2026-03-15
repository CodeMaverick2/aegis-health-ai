import { Link } from 'react-router-dom'
import { Shield, Brain, Activity, TrendingDown, ChevronRight, Heart, Droplets, Zap, CheckCircle, ArrowRight } from 'lucide-react'
import { GlassBackground } from '../components/layout/GlassBackground'

const STATS = [
  { value: '750M', label: 'people with diabetes', sub: '1 in 2 undiagnosed' },
  { value: '80%',  label: 'of chronic disease',   sub: 'is preventable' },
  { value: '4',    label: 'specialized AI agents', sub: 'working for you' },
]

const AGENTS = [
  { num: '01', name: 'Health Monitor',        desc: 'Analyzes vitals against your personal baseline, flags anomalies', color: 'text-aegis-400',  bg: 'bg-aegis-500/10' },
  { num: '02', name: 'Risk Assessor',         desc: 'Interprets ML model predictions and explains your top risk drivers', color: 'text-violet-400', bg: 'bg-violet-500/10' },
  { num: '03', name: 'Intervention Planner',  desc: 'Generates evidence-based 30-day prevention plans just for you',  color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { num: '04', name: 'Alert Manager',         desc: 'Assigns urgency levels and surfaces actionable next steps',  color: 'text-orange-400', bg: 'bg-orange-500/10' },
]

const DISEASES = [
  { icon: Droplets, name: 'Diabetes',      color: 'text-violet-400', bg: 'bg-violet-500/10', stat: '750M people affected' },
  { icon: Heart,    name: 'Heart Disease', color: 'text-red-400',    bg: 'bg-red-500/10',    stat: '#1 cause of death globally' },
  { icon: Zap,      name: 'Hypertension',  color: 'text-amber-400',  bg: 'bg-amber-500/10',  stat: '1.28B adults unaware' },
]

const HOW_IT_WORKS = [
  { step: '1', title: 'Check in daily', desc: 'Log vitals, lifestyle habits, and symptoms in under 2 minutes.' },
  { step: '2', title: 'AI analyzes instantly', desc: '4 specialized AI agents process your data simultaneously in a coordinated pipeline.' },
  { step: '3', title: 'Get your risk profile', desc: 'ML models predict your diabetes, heart, and hypertension risk.' },
  { step: '4', title: 'Follow your plan', desc: 'Personalized evidence-based prevention plan updates every check-in.' },
]

export default function Landing() {
  return (
    <div className="min-h-screen text-white overflow-x-hidden" style={{ background: '#070c14' }}>
      <GlassBackground />
      {/* Header */}
      <header
        className="fixed top-0 left-0 right-0 z-50"
        style={{ background: 'rgba(7,12,20,0.80)', backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-aegis-600 flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg">Aegis Health AI</span>
          </div>
          <Link
            to="/auth"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-aegis-600 hover:bg-aegis-500
                       text-sm font-semibold transition-all duration-200"
          >
            Get Started <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6 relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full
                        bg-aegis-600/5 blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative">
          <div className="inline-flex items-center gap-2 bg-aegis-500/10 border border-aegis-500/20
                          text-aegis-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-8 uppercase tracking-wider">
            <Brain className="w-3.5 h-3.5" />
            Preventive Healthcare · AI/ML
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold leading-tight tracking-tight mb-6">
            Catch disease{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-aegis-400 via-aegis-300 to-violet-400">
              before it starts
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Aegis uses a 4-agent AI system and clinical ML models to predict your risk of
            diabetes, heart disease, and hypertension — then builds a personalized prevention
            plan before symptoms ever appear.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/auth"
              className="px-8 py-4 rounded-xl bg-aegis-600 hover:bg-aegis-500 text-white font-bold
                         text-base transition-all duration-200 shadow-lg shadow-aegis-900/50 w-full sm:w-auto
                         flex items-center justify-center gap-2 group"
            >
              Start for free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Disease pills */}
          <div className="flex flex-wrap items-center justify-center gap-3 mt-10">
            {DISEASES.map(({ icon: Icon, name, color, bg, stat }) => (
              <div key={name} className={`flex items-center gap-2 ${bg} border border-white/5 px-4 py-2.5 rounded-xl`}>
                <Icon className={`w-4 h-4 ${color}`} />
                <div className="text-left">
                  <p className="text-xs font-semibold text-white">{name}</p>
                  <p className="text-xs text-slate-500">{stat}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-3 gap-8 text-center">
            {STATS.map(({ value, label, sub }) => (
              <div key={label}>
                <div className="text-4xl sm:text-5xl font-black text-white mb-1">{value}</div>
                <div className="text-slate-300 text-sm font-medium">{label}</div>
                <div className="text-slate-500 text-xs mt-0.5">{sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Agent Pipeline */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
              4 Specialized AI Agents
            </h2>
            <p className="text-slate-400 max-w-xl mx-auto">
              Each check-in triggers a coordinated pipeline of Claude AI agents,
              each with a distinct clinical role.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {AGENTS.map(({ num, name, desc, color, bg }) => (
              <div
                key={name}
                className="p-6 rounded-2xl transition-all duration-200 group"
                style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${bg} shrink-0`}>
                    <span className={`text-sm font-bold ${color}`}>{num}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">{name}</h3>
                    <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6" style={{ background: 'rgba(255,255,255,0.015)' }}>
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-white mb-3">How it works</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {HOW_IT_WORKS.map(({ step, title, desc }, i) => (
              <div key={step} className="relative">
                {i < HOW_IT_WORKS.length - 1 && (
                  <div className="hidden lg:block absolute top-5 left-full w-full h-px bg-slate-800 z-0 -translate-y-1/2" />
                )}
                <div className="relative z-10">
                  <div className="w-10 h-10 rounded-xl bg-aegis-600/20 border border-aegis-500/30 flex items-center justify-center mb-4">
                    <span className="text-aegis-400 font-bold text-sm">{step}</span>
                  </div>
                  <h3 className="font-semibold text-white mb-2 text-sm">{title}</h3>
                  <p className="text-slate-400 text-xs leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: Brain,        title: 'Clinical ML Models',       desc: 'Gradient Boosting & Random Forest models with AUC 0.78–0.84', iconStyle: { background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.2)' }, color: 'text-aegis-400' },
              { icon: TrendingDown, title: 'Explainable AI',           desc: 'Understand exactly which risk factors are driving your score', iconStyle: { background: 'rgba(139,92,246,0.12)', border: '1px solid rgba(139,92,246,0.2)' }, color: 'text-violet-400' },
              { icon: Activity,     title: 'Longitudinal Tracking',    desc: '14-day risk trend charts with personalized baseline', iconStyle: { background: 'rgba(16,185,129,0.12)', border: '1px solid rgba(16,185,129,0.2)' }, color: 'text-emerald-400' },
              { icon: Shield,       title: 'Evidence-Based Plans',     desc: 'Interventions grounded in ADA, ACC/AHA, and JNC 8 guidelines', iconStyle: { background: 'rgba(249,115,22,0.12)', border: '1px solid rgba(249,115,22,0.2)' }, color: 'text-orange-400' },
              { icon: CheckCircle,  title: '4-Level Alert System',     desc: 'Green → Yellow → Orange → Red urgency scoring with action steps', iconStyle: { background: 'rgba(239,68,68,0.12)', border: '1px solid rgba(239,68,68,0.2)' }, color: 'text-red-400' },
              { icon: Heart,        title: 'AI Health Chat',           desc: 'Context-aware conversational AI with full knowledge of your health data', iconStyle: { background: 'rgba(236,72,153,0.12)', border: '1px solid rgba(236,72,153,0.2)' }, color: 'text-pink-400' },
            ].map(({ icon: Icon, title, desc, iconStyle, color }) => (
              <div
                key={title}
                className="p-5 rounded-2xl transition-all duration-200"
                style={{ background: 'rgba(255,255,255,0.03)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.07)' }}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${color}`} style={iconStyle}>
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="font-semibold text-white text-sm mb-1">{title}</h3>
                <p className="text-slate-400 text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div
            className="p-10 rounded-2xl"
            style={{ background: 'linear-gradient(135deg, rgba(6,182,212,0.07) 0%, rgba(139,92,246,0.05) 100%)', backdropFilter: 'blur(20px)', border: '1px solid rgba(6,182,212,0.15)', boxShadow: '0 0 60px rgba(6,182,212,0.06)' }}
          >
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-5"
              style={{ background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.3)' }}>
              <Shield className="w-7 h-7 text-aegis-400" />
            </div>
            <h2 className="text-2xl font-bold text-white mb-3">
              Start protecting your health today
            </h2>
            <p className="text-slate-400 mb-8 leading-relaxed">
              Free forever. No credit card. Just clinical-grade AI
              working proactively to keep you healthy.
            </p>
            <Link
              to="/auth"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-aegis-600
                         hover:bg-aegis-500 text-white font-bold transition-all duration-200 group"
            >
              Get Started Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800 py-8 text-center">
        <div className="flex items-center justify-center gap-2.5 mb-3">
          <div className="w-6 h-6 rounded-md bg-aegis-600 flex items-center justify-center">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white">Aegis Health AI</span>
        </div>
        <p className="text-slate-500 text-xs">Healthcare & BioTech · AI/ML · Data Analytics</p>
        <p className="text-slate-600 text-xs mt-1">Not a substitute for professional medical advice.</p>
      </footer>
    </div>
  )
}
