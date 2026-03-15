export function LoadingSpinner({ size = 'md', className = '' }) {
  const s = { sm: 16, md: 28, lg: 44 }[size] || 28
  return (
    <svg
      width={s} height={s}
      viewBox="0 0 24 24"
      className={`animate-spin ${className}`}
      style={{ color: '#06b6d4' }}
    >
      <circle cx="12" cy="12" r="10" stroke="rgba(6,182,212,0.15)" strokeWidth="2.5" fill="none" />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke="currentColor" strokeWidth="2.5"
        strokeLinecap="round" fill="none"
      />
    </svg>
  )
}

export function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: '#070c14' }}>
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-14 h-14 rounded-2xl flex items-center justify-center"
          style={{ background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.2)' }}
        >
          <LoadingSpinner size="md" />
        </div>
        <p className="text-slate-500 text-sm font-medium">Loading Aegis...</p>
      </div>
    </div>
  )
}
