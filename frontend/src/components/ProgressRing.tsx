interface Props {
  pct: number      // 0–100
  size?: number
  strokeWidth?: number
  color?: string
  label?: string
  sublabel?: string
}

export default function ProgressRing({
  pct,
  size = 120,
  strokeWidth = 8,
  color = '#FFFFFF',
  label,
  sublabel,
}: Props) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.min(pct, 100) / 100) * circumference

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90"
      >
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 0.6s ease-out',
            filter: `drop-shadow(0 0 6px ${color}88)`,
          }}
        />
      </svg>

      {/* Center label */}
      <div className="absolute flex flex-col items-center justify-center">
        {label && (
          <span className="text-2xl font-bold text-white leading-none">{label}</span>
        )}
        {sublabel && (
          <span className="text-[10px] text-white/40 font-medium mt-0.5 tracking-wide uppercase">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  )
}
