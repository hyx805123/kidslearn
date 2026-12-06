import { useState, useRef, useEffect, useCallback } from 'react'
import type { MutableRefObject } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import HanziWriter from 'hanzi-writer'
import { CHARACTERS } from '@/constants/chinese-data'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Icon } from '@/components/ui/Icon'
import { useSound } from '@/hooks/useSound'
import { markViewed } from '@/utils/viewed'

interface HanziWriterDisplayProps {
  char: string
  writerRef: MutableRefObject<HanziWriter | null>
}

function HanziWriterDisplay({ char, writerRef }: HanziWriterDisplayProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    containerRef.current.innerHTML = ''
    writerRef.current = null

    const writer = HanziWriter.create(containerRef.current, char, {
      width: 240,
      height: 240,
      padding: 16,
      showOutline: true,
      showCharacter: false,
      strokeAnimationSpeed: 1,
      delayBetweenStrokes: 300,
      strokeColor: '#2a2722',
      outlineColor: '#e0c9c4',
      radicalColor: '#9c4f63',
      drawingColor: '#9c4f63',
      highlightColor: '#c4513e',
      highlightOnComplete: true,
      onLoadCharDataError: () => {
        if (containerRef.current) {
          containerRef.current.innerHTML = `
            <div style="width:240px;height:240px;display:flex;align-items:center;justify-content:center;
              border:2px solid #b7a98d;border-radius:16px;background:#fffcf4;">
              <span style="font-size:120px;color:#d8ccb6;font-family:KaiTi,STKaiti,楷体,serif;">${char}</span>
            </div>`
        }
      },
    })

    writerRef.current = writer

    return () => {
      writerRef.current = null
      if (containerRef.current) {
        containerRef.current.innerHTML = ''
      }
    }
  }, [char, writerRef])

  return (
    <div
      ref={containerRef}
      style={{
        width: '240px',
        height: '240px',
        margin: '0 auto',
        position: 'relative',
        borderRadius: '16px',
        border: '1.5px solid var(--ink)',
        overflow: 'hidden',
        background: '#fffcf4',
        backgroundImage: `
          linear-gradient(to right, transparent 49.5%, #e9d9c1 49.5%, #e9d9c1 50.5%, transparent 50.5%),
          linear-gradient(to bottom, transparent 49.5%, #e9d9c1 49.5%, #e9d9c1 50.5%, transparent 50.5%)
        `,
        boxShadow: 'var(--shadow-xs)',
      }}
    />
  )
}

export function StrokeOrder() {
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [currentStroke, setCurrentStroke] = useState(-1)
  const [animationDone, setAnimationDone] = useState(false)
  const writerRef = useRef<HanziWriter | null>(null)
  const { play } = useSound()

  const char = CHARACTERS[selectedIdx]

  useEffect(() => {
    markViewed('chinese-strokes', char.char)
  }, [char.char])

  const playAnimation = useCallback(() => {
    if (!writerRef.current || isAnimating) return

    setIsAnimating(true)
    setAnimationDone(false)
    setCurrentStroke(0)
    play('pop')

    writerRef.current.animateCharacter({
      onComplete: () => {
        setIsAnimating(false)
        setAnimationDone(true)
        setCurrentStroke(-1)
        play('correct')
      },
    })
  }, [isAnimating, play])

  const handleQuizMode = useCallback(() => {
    if (!writerRef.current || isAnimating) return

    setIsAnimating(true)
    setAnimationDone(false)
    setCurrentStroke(0)

    writerRef.current.quiz({
      onMistake: () => {
        play('wrong')
      },
      onCorrectStroke: (strokeData) => {
        setCurrentStroke(strokeData.strokeNum + 1)
        play('tick')
      },
      onComplete: () => {
        setIsAnimating(false)
        setAnimationDone(true)
        setCurrentStroke(-1)
        play('correct')
      },
    })
  }, [isAnimating, play])

  const handleSelectChar = (index: number) => {
    writerRef.current?.cancelQuiz()
    setSelectedIdx(index)
    setCurrentStroke(-1)
    setIsAnimating(false)
    setAnimationDone(false)
    play('click')
  }

  const handleReset = useCallback(() => {
    if (!writerRef.current) return
    writerRef.current.cancelQuiz()
    writerRef.current.hideCharacter()
    writerRef.current.showOutline()
    setIsAnimating(false)
    setAnimationDone(false)
    setCurrentStroke(-1)
  }, [])

  return (
    <div className="page tone-chinese">
      <PageHeader
        kicker="语文 · 笔顺"
        title="汉字笔顺"
        description="选一个字，先看笔顺动画，再在田字格里自己写一遍。写错也没关系，重新来就好。"
      >
        <span className="pill pill--tone">第 {selectedIdx + 1} / {CHARACTERS.length} 个</span>
      </PageHeader>

      <div className="letter-grid" aria-label="汉字列表">
        {CHARACTERS.map((item, index) => (
          <motion.button
            key={item.char}
            type="button"
            whileTap={{ scale: 0.94 }}
            onClick={() => handleSelectChar(index)}
            className={`letter-tile${selectedIdx === index ? ' is-active' : ''}`}
            aria-label={`学习汉字 ${item.char}`}
            aria-pressed={selectedIdx === index}
          >
            {item.char}
          </motion.button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={char.char}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
        >
          <Card tape>
            <div className="grid grid--2" style={{ alignItems: 'start' }}>
              <div style={{ textAlign: 'center' }}>
                <HanziWriterDisplay char={char.char} writerRef={writerRef} />
                <div className="row" style={{ justifyContent: 'center', marginTop: 16 }}>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={playAnimation}
                    disabled={isAnimating}
                    icon={<Icon name="play" size={15} />}
                  >
                    {isAnimating ? '演示中…' : animationDone ? '重新演示' : '笔顺演示'}
                  </Button>
                  <Button
                    variant="accent"
                    size="sm"
                    onClick={handleQuizMode}
                    disabled={isAnimating}
                    icon={<Icon name="pencil" size={15} />}
                  >
                    手写练习
                  </Button>
                  {(isAnimating || animationDone) && (
                    <Button variant="ghost" size="sm" onClick={handleReset}>
                      重置
                    </Button>
                  )}
                </div>
              </div>

              <div>
                <div className="row" style={{ alignItems: 'baseline', gap: 10 }}>
                  <span style={{ fontSize: 42, fontWeight: 700 }}>{char.char}</span>
                  <span className="pinyin" style={{ fontSize: 20, color: 'var(--ink-2)' }}>
                    {char.pinyin}
                  </span>
                </div>
                <p className="card-note">{char.meaning} · 共 {char.strokes} 画</p>

                <div className="divider" style={{ margin: '16px 0' }} />

                <p className="tiny muted" style={{ marginBottom: 8 }}>笔顺</p>
                <div className="row" style={{ gap: 6 }}>
                  {char.strokeOrder.map((stroke, index) => {
                    const active = isAnimating && currentStroke === index
                    const done = (isAnimating && currentStroke > index) || animationDone
                    return (
                      <motion.span
                        key={index}
                        animate={{
                          background: active ? 'var(--red)' : done ? 'var(--success-soft)' : 'var(--paper)',
                          color: active ? '#fff' : done ? 'var(--success)' : 'var(--ink-3)',
                          scale: active ? 1.12 : 1,
                        }}
                        transition={{ duration: 0.15 }}
                        style={{
                          padding: '5px 10px',
                          borderRadius: 8,
                          fontSize: 13,
                          fontWeight: 700,
                          border: '1px solid var(--rule-strong)',
                        }}
                      >
                        {index + 1}.{stroke}
                      </motion.span>
                    )
                  })}
                </div>

                {animationDone && (
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{ marginTop: 16, color: 'var(--success)', fontWeight: 800 }}
                  >
                    书写完成！
                  </motion.p>
                )}
              </div>
            </div>
          </Card>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
