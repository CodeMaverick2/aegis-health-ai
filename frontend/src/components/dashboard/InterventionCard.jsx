import { ChevronRight } from 'lucide-react'

const DIFFICULTY_COLOR = {
  easy:   'text-emerald-400 bg-emerald-500/10',
  medium: 'text-yellow-400 bg-yellow-500/10',
  hard:   'text-orange-400 bg-orange-500/10',
}

export function ActionItem({ action, why, difficulty, urgency }) {
  const badge = difficulty || urgency
  const badgeColor = difficulty
    ? DIFFICULTY_COLOR[difficulty] || DIFFICULTY_COLOR.easy
    : urgency === 'urgent' ? DIFFICULTY_COLOR.hard : urgency === 'soon' ? DIFFICULTY_COLOR.medium : DIFFICULTY_COLOR.easy

  return (
    <div className="flex items-start gap-3 py-3 border-b border-slate-800 last:border-0">
      <ChevronRight className="w-4 h-4 text-aegis-500 shrink-0 mt-0.5" />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-slate-200 font-medium">{action}</p>
        {why && <p className="text-xs text-slate-500 mt-0.5">{why}</p>}
      </div>
      {badge && (
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 capitalize ${badgeColor}`}>
          {badge}
        </span>
      )}
    </div>
  )
}
