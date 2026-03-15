import { useState, useEffect, useRef } from 'react'
import { Brain, Send, Sparkles, AlertCircle, TrendingUp, CheckCircle, ChevronRight, Zap, Eye, ClipboardList, Bell } from 'lucide-react'
import { agentApi, configApi } from '../lib/api'
import { LoadingSpinner } from '../components/ui/LoadingSpinner'
import { Badge, RiskBadge } from '../components/ui/Badge'
import { AlertBanner } from '../components/dashboard/AlertBanner'

// The 4 agent definitions (for display)
const AGENTS = [
  {
    id: 'health_monitor',
    step: 1,
    title: 'Health Monitor',
    desc: 'Analyzing vitals & detecting anomalies',
    icon: Eye,
    color: 'text-aegis-400',
    bg: 'bg-aegis-500/10',
    border: 'border-aegis-500/20',
    glowColor: '#06b6d4',
  },
  {
    id: 'risk_assessment',
    step: 2,
    title: 'Risk Assessor',
    desc: 'Scoring disease risks with ML models',
    icon: Zap,
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    glowColor: '#8b5cf6',
  },
  {
    id: 'intervention_plan',
    step: 3,
    title: 'Intervention Planner',
    desc: 'Creating your 30-day prevention plan',
    icon: ClipboardList,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    glowColor: '#10b981',
  },
  {
    id: 'alert',
    step: 4,
    title: 'Alert Manager',
    desc: 'Evaluating urgency & recommendations',
    icon: Bell,
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/20',
    glowColor: '#f97316',
  },
]

function AgentCard({ agent, data, isRunning }) {
  const Icon = agent.icon
  const isDone = !!data

  const borderColor = isDone ? agent.border.replace('border-', '') : 'rgba(255,255,255,0.07)'
  return (
    <div
      className="p-5 rounded-2xl transition-all duration-500"
      style={{
        background: isDone ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.02)',
        backdropFilter: 'blur(16px)',
        border: isDone ? `1px solid ${agent.glowColor}30` : '1px solid rgba(255,255,255,0.06)',
        boxShadow: isDone ? `0 0 24px ${agent.glowColor}10` : 'none',
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${isDone ? agent.bg : 'bg-slate-800'}`}>
          {isRunning
            ? <LoadingSpinner size="sm" />
            : isDone
            ? <Icon className={`w-4 h-4 ${agent.color}`} />
            : <span className="text-xs text-slate-500 font-bold">{agent.step}</span>
          }
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-sm font-semibold text-white truncate">{agent.title}</p>
            {isDone && <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
          </div>
          <p className="text-xs text-slate-500">{agent.desc}</p>
        </div>
      </div>

      {/* Content */}
      {isDone && <AgentContent id={agent.id} data={data} />}
      {!isDone && !isRunning && (
        <div className="text-xs text-slate-600 italic">Waiting to run...</div>
      )}
      {isRunning && (
        <div className="text-xs text-yellow-500 animate-pulse">Processing your health data...</div>
      )}
    </div>
  )
}

function AgentContent({ id, data }) {
  if (id === 'health_monitor') {
    return (
      <div className="space-y-2">
        <p className="text-xs text-slate-300 leading-relaxed">{data.summary}</p>
        {data.anomalies?.length > 0 && (
          <div className="space-y-1 mt-2">
            {data.anomalies.slice(0, 3).map((a, i) => (
              <div key={i} className="flex items-start gap-1.5 text-xs text-orange-400">
                <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" />
                <span>{a}</span>
              </div>
            ))}
          </div>
        )}
        {data.positive_findings?.length > 0 && (
          <div className="space-y-1">
            {data.positive_findings.slice(0, 2).map((f, i) => (
              <div key={i} className="flex items-start gap-1.5 text-xs text-emerald-400">
                <CheckCircle className="w-3 h-3 mt-0.5 shrink-0" />
                <span>{f}</span>
              </div>
            ))}
          </div>
        )}
        {data.trend && (
          <div className="mt-2">
            <Badge variant={data.trend === 'improving' ? 'green' : data.trend === 'declining' ? 'red' : 'slate'}>
              Trend: {data.trend}
            </Badge>
          </div>
        )}
      </div>
    )
  }

  if (id === 'risk_assessment') {
    const profile = data.risk_profile || {}
    return (
      <div className="space-y-3">
        {Object.entries(profile).map(([key, d]) => (
          <div key={key} className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 capitalize font-medium">
                {key.replace('_', ' ')}
              </span>
              <RiskBadge level={d.level} />
            </div>
            {d.top_drivers?.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {d.top_drivers.slice(0, 2).map((driver, i) => (
                  <span key={i} className="text-xs bg-slate-800 text-slate-400 px-2 py-0.5 rounded-full">{driver}</span>
                ))}
              </div>
            )}
            <p className="text-xs text-slate-500 leading-relaxed">{d.explanation}</p>
          </div>
        ))}
        {data.most_urgent_risk && data.most_urgent_risk !== 'none' && (
          <div className="flex items-center gap-2 mt-1">
            <TrendingUp className="w-3 h-3 text-orange-400" />
            <span className="text-xs text-orange-400 font-medium capitalize">
              Priority: {data.most_urgent_risk.replace('_', ' ')}
            </span>
          </div>
        )}
      </div>
    )
  }

  if (id === 'intervention_plan') {
    return (
      <div className="space-y-2">
        <p className="text-xs text-slate-300 leading-relaxed line-clamp-3">{data.summary}</p>
        {data.priority_focus && (
          <div className="flex items-center gap-2">
            <ChevronRight className="w-3 h-3 text-emerald-400" />
            <span className="text-xs text-emerald-400 font-medium">{data.priority_focus}</span>
          </div>
        )}
        {data.diet_actions?.length > 0 && (
          <p className="text-xs text-slate-500">{data.diet_actions.length + (data.exercise_actions?.length || 0) + (data.sleep_actions?.length || 0)} total action items across 5 domains</p>
        )}
      </div>
    )
  }

  if (id === 'alert') {
    const levelColors = { green: 'text-emerald-400', yellow: 'text-yellow-400', orange: 'text-orange-400', red: 'text-red-400' }
    return (
      <div className="space-y-2">
        <Badge variant={data.alert_level === 'green' ? 'green' : data.alert_level === 'yellow' ? 'yellow' : data.alert_level === 'orange' ? 'orange' : 'red'}>
          {data.alert_level?.toUpperCase()}
        </Badge>
        <p className="text-xs text-slate-300">{data.alert_message}</p>
        {data.follow_up_recommendation && (
          <p className="text-xs text-slate-500 italic">{data.follow_up_recommendation}</p>
        )}
      </div>
    )
  }

  return null
}

function ChatBubble({ role, content }) {
  return (
    <div className={`flex ${role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
      {role === 'assistant' && (
        <div className="w-6 h-6 rounded-full bg-aegis-600/30 flex items-center justify-center mr-2 mt-1 shrink-0">
          <Brain className="w-3.5 h-3.5 text-aegis-400" />
        </div>
      )}
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${role === 'user' ? 'rounded-br-sm' : 'rounded-bl-sm'}`}
        style={role === 'user'
          ? { background: 'linear-gradient(135deg,#0891b2,#06b6d4)', color: '#fff' }
          : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.09)', color: '#cbd5e1' }
        }
      >
        {content}
      </div>
    </div>
  )
}

const QUICK_QUESTIONS = [
  'Why is my diabetes risk high?',
  'What foods should I avoid?',
  'How much exercise do I need?',
  'What do my blood pressure numbers mean?',
]

export default function Insights() {
  const [analysis, setAnalysis] = useState(null)
  const [analysisLoading, setAnalysisLoading] = useState(false)
  const [activeAgentIndex, setActiveAgentIndex] = useState(-1)
  const [analysisError, setAnalysisError] = useState('')
  const [provider, setProvider] = useState(null)
  const [messages, setMessages] = useState([
    { role: 'assistant', content: "Hi! I'm Aegis, your AI health companion. Run the analysis above to get a full health assessment, then ask me anything about your risks, symptoms, or how to improve your health." }
  ])
  const [chatInput, setChatInput] = useState('')
  const [chatLoading, setChatLoading] = useState(false)
  const chatEndRef = useRef(null)

  useEffect(() => {
    agentApi.latestAnalysis().then((res) => setAnalysis(res.data)).catch(() => null)
    configApi.getProvider().then((res) => setProvider(res.data)).catch(() => null)
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const runAnalysis = async () => {
    setAnalysisLoading(true)
    setAnalysisError('')
    setAnalysis(null)

    // Simulate step-by-step agent progress
    for (let i = 0; i < AGENTS.length; i++) {
      setActiveAgentIndex(i)
      await new Promise(r => setTimeout(r, 600))
    }

    try {
      const res = await agentApi.analyze()
      setAnalysis(res.data)
      setActiveAgentIndex(-1)
    } catch (err) {
      setAnalysisError(err.response?.data?.detail || 'Analysis failed. Make sure you have a recent check-in.')
      setActiveAgentIndex(-1)
    } finally {
      setAnalysisLoading(false)
    }
  }

  const sendChat = async (message) => {
    const userMsg = (typeof message === 'string' ? message : chatInput).trim()
    if (!userMsg || chatLoading) return
    setChatInput('')
    setMessages(prev => [...prev, { role: 'user', content: userMsg }])
    setChatLoading(true)
    try {
      const res = await agentApi.chat(userMsg)
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }])
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I couldn't process that. Please try again." }])
    } finally {
      setChatLoading(false)
    }
  }

  const handleChatSubmit = (e) => { e.preventDefault(); sendChat(chatInput) }

  const alert = analysis?.alert
  const monitorData = analysis?.health_monitor
  const riskData = analysis?.risk_assessment
  const planData = analysis?.intervention_plan

  const agentDataMap = {
    health_monitor: monitorData,
    risk_assessment: riskData,
    intervention_plan: planData,
    alert: alert,
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6 pb-24 md:pb-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">AI Health Insights</h1>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <p className="text-slate-400 text-sm">4-agent analysis pipeline</p>
            {provider && (
              <span
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.25)', color: '#22d3ee' }}
              >
                <Zap className="w-3 h-3" />
                {provider.model_name}
              </span>
            )}
          </div>
        </div>
        <button
          onClick={runAnalysis}
          disabled={analysisLoading}
          className="btn-primary flex items-center gap-2 text-sm shrink-0"
        >
          {analysisLoading ? <LoadingSpinner size="sm" /> : <Sparkles className="w-4 h-4" />}
          {analysisLoading ? 'Agents running...' : analysis ? 'Re-Analyze' : 'Run Analysis'}
        </button>
      </div>

      {analysisError && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {analysisError}
        </div>
      )}

      {/* Alert Banner */}
      {alert && <AlertBanner level={alert.alert_level} message={alert.alert_message} actionRequired={alert.action_required} />}

      {/* Agent Pipeline */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-widest">
            4-Agent Analysis Pipeline
          </h2>
          {analysis && <Badge variant="green">Complete</Badge>}
          {analysisLoading && <Badge variant="yellow">Running</Badge>}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {AGENTS.map((agent, i) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              data={agentDataMap[agent.id]}
              isRunning={analysisLoading && activeAgentIndex === i}
            />
          ))}
        </div>
      </div>

      {/* Chat Section */}
      <div
        className="flex flex-col rounded-2xl overflow-hidden"
        style={{
          minHeight: '480px', maxHeight: '560px',
          background: 'rgba(255,255,255,0.03)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        }}
      >
        <div className="flex items-center gap-3 p-4 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="w-8 h-8 rounded-lg bg-aegis-600/20 flex items-center justify-center">
            <Brain className="w-4 h-4 text-aegis-400" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-white">Chat with Aegis</p>
            <p className="text-xs text-slate-400">Context-aware AI health companion</p>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs text-slate-400">Online</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.map((msg, i) => <ChatBubble key={i} {...msg} />)}
          {chatLoading && (
            <div className="flex justify-start">
              <div className="w-6 h-6 rounded-full bg-aegis-600/30 flex items-center justify-center mr-2 mt-1 shrink-0">
                <Brain className="w-3.5 h-3.5 text-aegis-400" />
              </div>
              <div className="rounded-2xl rounded-bl-sm px-4 py-3" style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.09)' }}>
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 rounded-full bg-slate-500 animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Quick questions */}
        {messages.length < 3 && (
          <div className="px-4 pb-2 flex flex-wrap gap-2 shrink-0">
            {QUICK_QUESTIONS.map(q => (
              <button
                key={q}
                onClick={() => sendChat(q)}
                disabled={chatLoading}
                className="text-xs px-3 py-1.5 rounded-full bg-slate-800 text-slate-400
                           hover:bg-aegis-600/20 hover:text-aegis-400 transition-all border border-slate-700
                           hover:border-aegis-500/30"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleChatSubmit} className="p-4 flex gap-3 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <input
            className="input flex-1"
            placeholder="Ask about your risks, symptoms, or prevention tips..."
            value={chatInput}
            onChange={e => setChatInput(e.target.value)}
            disabled={chatLoading}
          />
          <button
            type="submit"
            disabled={!chatInput.trim() || chatLoading}
            className="btn-primary px-4 py-3 flex items-center gap-2 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  )
}
