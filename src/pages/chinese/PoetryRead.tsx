import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { POEMS } from '@/constants/chinese-data'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Icon } from '@/components/ui/Icon'
import { useSound } from '@/hooks/useSound'
import { markViewed } from '@/utils/viewed'

export function PoetryRead() {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [showPinyin, setShowPinyin] = useState(true)
  const [showTranslation, setShowTranslation] = useState(false)
  const { play } = useSound()

  const poem = POEMS[selectedIdx]

  useEffect(() => {
    markViewed('chinese-poems', poem.title)
  }, [poem.title])

  return (
    <div className="page tone-chinese">
      <PageHeader
        kicker="语文 · 古诗"
        title="古诗诵读"
        description="先看拼音读一遍，再看译文理解意思。读的时候可以慢一点，注意停顿。"
      >
        <span className="pill pill--tone">{POEMS.length} 首</span>
      </PageHeader>

      <div className="segmented" role="tablist" aria-label="选择古诗">
        {POEMS.map((item, index) => (
          <button
            key={item.title}
            type="button"
            role="tab"
            aria-selected={selectedIdx === index}
            className={`segmented__item${selectedIdx === index ? ' is-active' : ''}`}
            onClick={() => { setSelectedIdx(index); play('click') }}
          >
            {item.title}
          </button>
        ))}
      </div>

      <motion.div key={poem.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <Card tape>
          <div style={{ textAlign: 'center', marginBottom: 22 }}>
            <h2 style={{ fontSize: 26, fontFamily: 'var(--font-song)', letterSpacing: '0.08em' }}>
              {poem.title}
            </h2>
            <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>
              〔{poem.dynasty}〕{poem.author}
            </p>
          </div>

          <div style={{ maxWidth: 460, margin: '0 auto' }}>
            {poem.lines.map((line, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.08 }}
                style={{ marginBottom: 14, textAlign: 'center' }}
              >
                {showPinyin && <p className="poem-pinyin">{poem.pinyin[index]}</p>}
                <p className="poem-line">{line}</p>
              </motion.div>
            ))}
          </div>

          <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}>
            <Button
              variant={showPinyin ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => setShowPinyin(!showPinyin)}
            >
              {showPinyin ? '隐藏拼音' : '显示拼音'}
            </Button>
            <Button
              variant={showTranslation ? 'primary' : 'ghost'}
              size="sm"
              onClick={() => { setShowTranslation(!showTranslation); play('pop') }}
              icon={<Icon name="book" size={15} />}
            >
              {showTranslation ? '隐藏译文' : '查看译文'}
            </Button>
          </div>

          {showTranslation && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              style={{
                marginTop: 20,
                padding: '18px 20px',
                background: 'var(--paper)',
                border: '1px dashed var(--rule-strong)',
                borderRadius: 12,
              }}
            >
              <p style={{ fontSize: 15, lineHeight: 1.9 }}>
                <strong>译文：</strong>
                {poem.translation}
              </p>
            </motion.div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}
