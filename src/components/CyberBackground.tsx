export function CyberBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#08090D]"
    >
      {/* Subtle drifting architectural grid */}
      <div className="vault-grid-bg animate-grid-drift absolute -inset-16 opacity-65" />

      {/* Warm golden ambient vault core glow */}
      <div
        className="absolute left-1/2 top-[18%] h-[540px] w-[780px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-25 blur-[130px]"
        style={{
          background:
            'radial-gradient(circle, rgba(214,180,92,0.34) 0%, rgba(214,180,92,0.08) 45%, transparent 75%)',
        }}
      />

      {/* Deep crimson atmospheric shadow at lower corner */}
      <div
        className="absolute bottom-[-120px] right-[-80px] h-[460px] w-[620px] rounded-full opacity-20 blur-[140px]"
        style={{
          background:
            'radial-gradient(circle, rgba(227,75,75,0.32) 0%, rgba(227,75,75,0.06) 50%, transparent 75%)',
        }}
      />

      {/* Slow-moving dim red laser security beams */}
      <div
        className="animate-laser-a absolute -left-24 top-[26%] h-[1px] w-[125vw]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(227,75,75,0.48) 28%, rgba(227,75,75,0.72) 52%, rgba(227,75,75,0.35) 82%, transparent 100%)',
          boxShadow: '0 0 12px rgba(227,75,75,0.35)',
        }}
      />
      <div
        className="animate-laser-b absolute -left-24 top-[68%] h-[1px] w-[125vw]"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(227,75,75,0.3) 20%, rgba(227,75,75,0.58) 60%, rgba(227,75,75,0.25) 85%, transparent 100%)',
          boxShadow: '0 0 10px rgba(227,75,75,0.28)',
        }}
      />

      {/* Faint surveillance camera framing marks */}
      <div className="absolute left-6 top-20 h-6 w-6 border-l border-t border-[#D6B45C]/20" />
      <div className="absolute right-6 top-20 h-6 w-6 border-r border-t border-[#D6B45C]/20" />
      <div className="absolute bottom-6 left-6 h-6 w-6 border-b border-l border-[#D6B45C]/20" />
      <div className="absolute bottom-6 right-6 h-6 w-6 border-b border-r border-[#D6B45C]/20" />

      {/* Vignette for effortless readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 45%, rgba(8,9,13,0.78) 100%)',
        }}
      />
    </div>
  );
}
