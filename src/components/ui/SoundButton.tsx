import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

interface SoundButtonProps {
  onPlay: () => void
  label?: string
  disabled?: boolean
  className?: string
}

export function SoundButton({ onPlay, label = '听一听', disabled, className }: SoundButtonProps) {
  const [playing, setPlaying] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current)
  }, [])

  const handleClick = () => {
    if (disabled) return
    onPlay()
    setPlaying(true)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setPlaying(false), 900)
  }

  return (
    <button
      type="button"
      className={['audio-btn', className].filter(Boolean).join(' ')}
      onClick={handleClick}
      disabled={disabled}
      aria-label={label}
    >
      <Icon name="sound" size={17} />
      <span className="wave" aria-hidden="true">
        <span style={{ animationPlayState: playing ? 'running' : 'paused' }} />
        <span style={{ animationPlayState: playing ? 'running' : 'paused' }} />
        <span style={{ animationPlayState: playing ? 'running' : 'paused' }} />
        <span style={{ animationPlayState: playing ? 'running' : 'paused' }} />
      </span>
      {label}
    </button>
  )
}
