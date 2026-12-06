import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { IDIOMS } from '@/constants/chinese-data'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Icon } from '@/components/ui/Icon'
import { useSound } from '@/hooks/useSound'
import { markViewed } from '@/utils/viewed'

export function IdiomStory() {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [showStory, setShowStory] = useState(false)
  const { play } = useSound()

  const idiom = IDIOMS[selectedIdx]

  useEffect(() => {
    markViewed('chinese-idioms', idiom.idiom)
  }, [idiom.idiom])

  return (
    <div className="page tone-chinese">
      <PageHeader
        kicker="语文 · 成语"
        title="成语故事"
        description="每个成语背后都有一个小故事。先看故事，再回来看意思，会记得更牢。"
      >
        <span className="pill pill--tone">{IDIOMS.length} 个成语</span>
      </PageHeader>

      <div className="segmented" role="tablist" aria-label="选择成语">
        {IDIOMS.map((item, index) => (
          <button
            key={item.idiom}
            type="button"
            role="tab"
            aria-selected={selectedIdx === index}
            className={`segmented__item${selectedIdx === index ? ' is-active' : ''}`}
            onClick={() => {
              setSelectedIdx(index)
              setShowStory(false)
              play('click')
            }}
          >
            {item.idiom}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={idiom.idiom}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
        >
          <Card tape>
            <h2 style={{ fontSize: 28, color: 'var(--plum)' }}>{idiom.idiom}</h2>
            <p className="pinyin muted" style={{ fontSize: 15, marginTop: 2 }}>
              {idiom.pinyin}
            </p>

            <div className="divider" style={{ margin: '18px 0' }} />

            <p style={{ fontSize: 16, lineHeight: 1.9 }}>
              <strong>释义：</strong>
              {idiom.meaning}
            </p>

            {!showStory ? (
              <div style={{ marginTop: 18 }}>
                <Button
                  variant="secondary"
                  onClick={() => { setShowStory(true); play('pop') }}
                  icon={<Icon name="book" size={16} />}
                >
                  看故事
                </Button>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
                <div
                  style={{
                    marginTop: 18,
                    padding: '18px 20px',
                    background: 'var(--gold-soft)',
                    border: '1px dashed var(--rule-strong)',
                    borderRadius: 12,
                  }}
                >
                  <p style={{ fontSize: 15, lineHeight: 2 }}>{idiom.story}</p>
                </div>
                <p style={{ marginTop: 14, fontSize: 14, color: 'var(--ink-2)' }}>
                  <strong>造句：</strong>
                  {idiom.example}
                </p>
              </motion.div>
            )}
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
