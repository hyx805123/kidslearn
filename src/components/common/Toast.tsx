import { motion, AnimatePresence } from 'framer-motion'
import { useEffect, useState } from 'react'
import { Icon } from '@/components/ui/Icon'

interface ToastProps {
  message: string
  type?: 'success' | 'error' | 'info'
  duration?: number
  onClose: () => void
}

const typeConfig = {
  success: { icon: 'check' as const },
  error: { icon: 'close' as const },
  info: { icon: 'spark' as const },
}

export function Toast({ message, type = 'info', duration = 2500, onClose }: ToastProps) {
  const [visible, setVisible] = useState(true)
  const config = typeConfig[type]

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(onClose, 300)
    }, duration)
    return () => clearTimeout(timer)
  }, [duration, onClose])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`toast toast--${type}`}
          role="status"
        >
          <Icon name={config.icon} size={17} />
          {message}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
