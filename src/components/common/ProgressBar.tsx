import { motion } from 'framer-motion'

type Tone = 'pinyin' | 'math' | 'chinese' | 'english' | 'challenge' | 'ink'

interface ProgressBarProps {
  value: number
  tone?: Tone
  height?: number
  label?: string
  showPercent?: boolean
  segments?: number
}

export function ProgressBar({
  value,
  tone = 'pinyin',
  height = 12,
  label,
  showPercent,
  segments,
}: ProgressBarProps) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100)
  const toneClass = `tone-${tone}`

  if (segments && segments > 0) {
    const done = Math.round(Math.min(1, Math.max(0, value)) * segments)
    return (
      <div className={toneClass}>
        {(label || showPercent) && (
          <div className="progress-meta">
            <span>{label}</span>
            {showPercent && <span>{percent}%</span>}
          </div>
        )}
        <div className="progress progress--segmented" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
          {Array.from({ length: segments }).map((_, i) => (
            <span key={i} className={`progress__seg${i < done ? ' is-done' : ''}`} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className={toneClass}>
      {(label || showPercent) && (
        <div className="progress-meta">
          <span>{label}</span>
          {showPercent && <span>{percent}%</span>}
        </div>
      )}
      <div
        className="progress"
        style={{ height }}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
      >
        <motion.div
          className="progress__fill"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
          style={{ background: 'var(--tone)' }}
        />
      </div>
    </div>
  )
}
