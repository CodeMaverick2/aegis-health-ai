/**
 * Floating gradient orbs that make glassmorphism cards pop.
 * Fixed behind all content — renders once, costs nothing.
 */
export function GlassBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      {/* Top-left cyan orb */}
      <div
        className="bg-orb"
        style={{
          width: 640,
          height: 640,
          top: '-15%',
          left: '-10%',
          background: 'radial-gradient(circle, rgba(6,182,212,0.18) 0%, transparent 70%)',
        }}
      />
      {/* Bottom-right violet orb */}
      <div
        className="bg-orb"
        style={{
          width: 560,
          height: 560,
          bottom: '-15%',
          right: '-10%',
          background: 'radial-gradient(circle, rgba(124,58,237,0.14) 0%, transparent 70%)',
        }}
      />
      {/* Center subtle teal orb */}
      <div
        className="bg-orb"
        style={{
          width: 400,
          height: 400,
          top: '45%',
          left: '55%',
          transform: 'translate(-50%, -50%)',
          background: 'radial-gradient(circle, rgba(20,184,166,0.09) 0%, transparent 70%)',
        }}
      />
    </div>
  )
}
