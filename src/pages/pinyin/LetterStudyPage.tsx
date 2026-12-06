import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { PinyinLetter } from '@/constants/pinyin-data'
import { SPELLING_COMBOS } from '@/constants/pinyin-data'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { PageHeader } from '@/components/ui/PageHeader'
import { SoundButton } from '@/components/ui/SoundButton'
import { Icon } from '@/components/ui/Icon'
import { useSound } from '@/hooks/useSound'
import { pinyinAudio } from '@/utils/audio'
import { markViewed } from '@/utils/viewed'

interface LetterStudyPageProps {
  kicker: string
  title: string
  description: string
  letters: PinyinLetter[]
  tone: 'pinyin' | 'chinese'
  viewedKind: string
}

export function LetterStudyPage({ kicker, title, description, letters, tone, viewedKind }: LetterStudyPageProps) {
  const [selectedIndex, setSelectedIndex] = useState(0)
  const { play } = useSound()

  const groups = useMemo(() => {
    const map = new Map<string, PinyinLetter[]>()
    letters.forEach((letter) => {
      const list = map.get(letter.group) ?? []
      list.push(letter)
      map.set(letter.group, list)
    })
    return Array.from(map.entries())
  }, [letters])

  const selected = letters[selectedIndex]
  const blendDemo = SPELLING_COMBOS.find(
    (item) => item.initial === selected.char && item.final === 'a',
  )

  const select = (letter: PinyinLetter) => {
    const index = letters.findIndex((item) => item.char === letter.char)
    setSelectedIndex(index)
    play('click')
    markViewed(viewedKind, letter.char)
    pinyinAudio.playPinyin(letter.char)
  }

  const step = (offset: number) => {
    const next = (selectedIndex + offset + letters.length) % letters.length
    setSelectedIndex(next)
    pinyinAudio.playPinyin(letters[next].char)
  }

  return (
    <div className={`page tone-${tone}`}>
      <PageHeader kicker={kicker} title={title} description={description}>
        <span className="pill pill--tone">
          {selected.group} · 第 {selectedIndex + 1} / {letters.length} 个
        </span>
      </PageHeader>

      <div className="pinyin-layout">
        <section className="stack" aria-label={`${title}列表`}>
          {groups.map(([group, items]) => (
            <div className="stack" key={group} style={{ gap: 8 }}>
              <div className="row row--between">
                <h3 className="section-title" style={{ fontSize: 16 }}>
                  {group}
                </h3>
                <span className="section-note">{items.length} 个</span>
              </div>
              <div className="letter-grid">
                {items.map((letter) => (
                  <motion.button
                    key={letter.char}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    className={`letter-tile${selected.char === letter.char ? ' is-active' : ''}`}
                    onClick={() => select(letter)}
                    aria-label={`学习 ${letter.char}，读音 ${letter.pinyin}`}
                    aria-pressed={selected.char === letter.char}
                  >
                    <span>{letter.char}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          ))}
        </section>

        <aside className="letter-detail">
          <AnimatePresence mode="wait">
            <motion.div
              key={selected.char}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18 }}
            >
              <Card tape>
                <div className="row row--between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <span className="letter-glyph">{selected.char}</span>
                    <p className="letter-detail__pinyin">{selected.pinyin}</p>
                  </div>
                  <span className="sticker">{selected.group}</span>
                </div>

                <div className="divider" style={{ margin: '18px 0' }} />

                <div className="stack" style={{ gap: 10 }}>
                  <div className="row">
                    <span className="pill">例字</span>
                    <span style={{ fontSize: 18, fontWeight: 800 }}>
                      {selected.exampleChar}
                    </span>
                    <span className="pinyin muted">{selected.examplePinyin}</span>
                  </div>

                  <p className="pinyin-tip">{selected.tip}</p>

                  {blendDemo && (
                    <div className="pinyin-tip">
                      试着拼一拼：{selected.char} — a — {blendDemo.plain}，就是「{blendDemo.word}」。
                    </div>
                  )}
                </div>

                <div className="row" style={{ marginTop: 20 }}>
                  <SoundButton
                    label="读一读"
                    onPlay={() => pinyinAudio.playPinyin(selected.char)}
                  />
                  {blendDemo && (
                    <SoundButton
                      label="听拼读"
                      onPlay={() =>
                        pinyinAudio.playBlend(selected.char, 'a', blendDemo.audioKey)
                      }
                    />
                  )}
                </div>

                <div className="row row--between" style={{ marginTop: 18 }}>
                  <Button variant="ghost" size="sm" onClick={() => step(-1)} icon={<Icon name="arrowLeft" size={16} />}>
                    上一个
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => step(1)}>
                    下一个
                    <Icon name="arrowRight" size={16} />
                  </Button>
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>
        </aside>
      </div>
    </div>
  )
}
