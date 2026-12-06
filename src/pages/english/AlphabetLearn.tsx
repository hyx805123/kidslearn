import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ALPHABET } from '@/constants/english-data'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Icon } from '@/components/ui/Icon'
import { useSound } from '@/hooks/useSound'
import { cdnTTS } from '@/utils/audio'
import { markViewed } from '@/utils/viewed'

export function AlphabetLearn() {
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const { play } = useSound()

  const letter = selectedIdx !== null ? ALPHABET[selectedIdx] : null

  const select = (index: number) => {
    const item = ALPHABET[index]
    setSelectedIdx(index)
    play('click')
    markViewed('alphabet', item.upper)
    cdnTTS.speakEnglish(item.upper)
  }

  const speakLetter = () => {
    if (!letter) return
    cdnTTS.speakSequence([letter.upper, letter.word], 'en')
  }

  return (
    <div className="page tone-english">
      <PageHeader
        kicker="英语 · 字母"
        title="26 个字母"
        description="点击字母听发音。每个字母都有一个代表单词，先听字母名，再听单词。"
      >
        <span className="pill pill--tone">{ALPHABET.length} 个字母</span>
      </PageHeader>

      <div className="letter-grid" aria-label="字母列表">
        {ALPHABET.map((item, index) => (
          <motion.button
            key={item.upper}
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => select(index)}
            className={`letter-tile${selectedIdx === index ? ' is-active' : ''}`}
            aria-label={`字母 ${item.upper}，单词 ${item.word}`}
            aria-pressed={selectedIdx === index}
          >
            {item.upper}
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {letter ? (
          <motion.div
            key={letter.upper}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <Card tape>
              <div className="row" style={{ alignItems: 'flex-end', gap: 18 }}>
                <span style={{ fontSize: 84, fontWeight: 800, lineHeight: 1, color: 'var(--green)' }}>
                  {letter.upper}
                </span>
                <span style={{ fontSize: 84, fontWeight: 800, lineHeight: 1, color: 'var(--ink-3)' }}>
                  {letter.lower}
                </span>
              </div>

              <div className="divider" style={{ margin: '18px 0' }} />

              <div className="stack" style={{ gap: 8 }}>
                <p className="muted" style={{ fontSize: 14 }}>
                  音标 <strong className="pinyin">{letter.phonetic}</strong>
                </p>
                <p style={{ fontSize: 20, fontWeight: 700 }}>
                  {letter.word} <span className="muted" style={{ fontWeight: 400 }}>= {letter.wordChinese}</span>
                </p>
              </div>

              <div className="row" style={{ marginTop: 20 }}>
                <Button variant="accent" onClick={speakLetter} icon={<Icon name="sound" size={16} />}>
                  播放字母和单词
                </Button>
              </div>
            </Card>
          </motion.div>
        ) : (
          <Card tint className="empty">
            点上面的任意字母开始。
          </Card>
        )}
      </AnimatePresence>
    </div>
  )
}
