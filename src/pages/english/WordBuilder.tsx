import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { WORDS } from '@/constants/english-data'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Confetti } from '@/components/common/Confetti'
import { Icon } from '@/components/ui/Icon'
import { useSound } from '@/hooks/useSound'
import { useUserStore } from '@/store/useUserStore'
import { cdnTTS } from '@/utils/audio'
import { shuffleArray } from '@/utils/random'
import { recordPractice } from '@/services/progress'
import { checkBadges } from '@/utils/badge-checker'

interface LetterTile {
  id: string
  letter: string
  used: boolean
}

function createTiles(word: typeof WORDS[0]): LetterTile[] {
  const extras = ['x', 'z', 'q', 'w', 'y', 'k'].filter(c => !word.letters.includes(c)).slice(0, 2)
  const letters = [...word.letters, ...extras]
  const shuffled = shuffleArray(letters, Math.random)
  return shuffled.map((letter, i) => ({ id: `tile-${i}-${letter}-${Date.now()}`, letter, used: false }))
}

export function WordBuilder() {
  const [wordIdx, setWordIdx] = useState(0)
  const word = WORDS[wordIdx]

  const [tiles, setTiles] = useState<LetterTile[]>(() => createTiles(WORDS[0]))
  const [slots, setSlots] = useState<(string | null)[]>(() => Array(WORDS[0].letters.length).fill(null))
  const [result, setResult] = useState<'correct' | 'wrong' | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [score, setScore] = useState(0)
  const { play, comboCorrect, comboWrong } = useSound()
  const { addExp } = useUserStore()

  const checkWord = useCallback((newSlots: (string | null)[]) => {
    if (newSlots.some(s => s === null)) return
    const spelled = newSlots.join('')
    if (spelled === word.english) {
      setResult('correct')
      setScore(s => s + 1)
      setShowConfetti(true)
      comboCorrect()
      addExp(10)
      void recordPractice({
        subject: 'english',
        moduleId: 'words',
        correct: 1,
        total: 1,
      }).then(() => checkBadges())
      setTimeout(() => {
        cdnTTS.speakEnglish(word.english)
      }, 500)
    } else {
      setResult('wrong')
      comboWrong()
      void recordPractice({
        subject: 'english',
        moduleId: 'words',
        correct: 0,
        total: 1,
      })
      void import('@/utils/wrongAnswer').then(({ recordWrongAnswer }) =>
        recordWrongAnswer({
          subject: 'english',
          questionType: 'word-spelling',
          question: `拼出「${word.chinese}」`,
          userAnswer: spelled,
          correctAnswer: word.english,
        })
      )
    }
  }, [word, comboCorrect, comboWrong, addExp])

  const handleTileClick = (tileId: string) => {
    if (result) return
    const tile = tiles.find(t => t.id === tileId)
    if (!tile || tile.used) return

    const emptyIdx = slots.indexOf(null)
    if (emptyIdx === -1) return

    setTiles(tiles.map(t => t.id === tileId ? { ...t, used: true } : t))
    const newSlots = [...slots]
    newSlots[emptyIdx] = tile.letter
    setSlots(newSlots)
    play('click')
    checkWord(newSlots)
  }

  const handleSlotClick = (slotIdx: number) => {
    if (result) return
    const letter = slots[slotIdx]
    if (!letter) return

    const newSlots = [...slots]
    newSlots[slotIdx] = null
    setSlots(newSlots)

    let restored = false
    setTiles(tiles.map(t => {
      if (!restored && t.used && t.letter === letter) {
        restored = true
        return { ...t, used: false }
      }
      return t
    }))
    play('pop')
  }

  const nextWord = () => {
    const nextIdx = (wordIdx + 1) % WORDS.length
    setWordIdx(nextIdx)
    setSlots(Array(WORDS[nextIdx].letters.length).fill(null))
    setTiles(createTiles(WORDS[nextIdx]))
    setResult(null)
    setShowConfetti(false)
  }

  const resetWord = () => {
    setSlots(Array(word.letters.length).fill(null))
    setTiles(createTiles(word))
    setResult(null)
  }

  return (
    <div className="page tone-english">
      <Confetti fire={showConfetti} />
      <PageHeader
        kicker="英语 · 单词"
        title="把字母拼成单词"
        description="点击字母按顺序填入空格。点已填的字母可以退回。拼对后会朗读这个单词。"
      >
        <span className="pill pill--tone">已拼出 {score} 个</span>
      </PageHeader>

      <Card tape>
        <div className="row row--between" style={{ alignItems: 'flex-start' }}>
          <div>
            <span className="pill">
              {word.category === 'animals' ? '动物' : word.category === 'fruits' ? '水果' : word.category === 'colors' ? '颜色' : word.category === 'food' ? '食物' : word.category === 'nature' ? '自然' : '常用词'}
            </span>
            <h2 style={{ fontSize: 26, marginTop: 8 }}>拼出：{word.chinese}</h2>
            <p className="card-note">这个单词有 {word.letters.length} 个字母。</p>
          </div>
          <SliderHint letters={word.letters.length} />
        </div>

        <div className="divider" style={{ margin: '20px 0' }} />

        <div className="row" style={{ justifyContent: 'center', marginBottom: 22 }}>
          {slots.map((value, index) => (
            <button
              key={index}
              type="button"
              className={`letter-chip${value ? ' is-picked' : ''}`}
              onClick={() => handleSlotClick(index)}
              style={{ minWidth: 48, minHeight: 52, width: 48, opacity: value ? 1 : 0.6 }}
              aria-label={value ? `第 ${index + 1} 个字母 ${value}，点击退回` : `第 ${index + 1} 个空格`}
            >
              {value ?? '·'}
            </button>
          ))}
        </div>

        <div className="row" style={{ justifyContent: 'center' }}>
          {tiles.map((tile) => (
            <motion.button
              key={tile.id}
              type="button"
              whileTap={!tile.used ? { scale: 0.92 } : undefined}
              onClick={() => handleTileClick(tile.id)}
              disabled={tile.used}
              className={`letter-chip${tile.used ? ' is-used' : ''}`}
              style={{ width: 48, height: 52, minWidth: 48, minHeight: 52 }}
              aria-label={`字母 ${tile.letter}`}
            >
              {tile.letter}
            </motion.button>
          ))}
        </div>

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center', marginTop: 22 }}
          >
            {result === 'correct' ? (
              <>
                <p style={{ color: 'var(--success)', fontWeight: 800, fontSize: 18 }}>
                  拼对了！{word.english} = {word.chinese}
                </p>
                <div className="row" style={{ justifyContent: 'center', marginTop: 12 }}>
                  <Button variant="accent" onClick={nextWord} icon={<Icon name="arrowRight" size={16} />}>
                    下一个单词
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p style={{ color: 'var(--danger)', fontWeight: 800 }}>顺序不对，再试一次。</p>
                <div className="row" style={{ justifyContent: 'center', marginTop: 12 }}>
                  <Button variant="ghost" onClick={resetWord} icon={<Icon name="refresh" size={16} />}>
                    重新拼写
                  </Button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </Card>
    </div>
  )
}

function SliderHint({ letters }: { letters: number }) {
  return (
    <div className="stat" style={{ minWidth: 90 }}>
      <div className="stat__value">{letters}</div>
      <div className="stat__label">个字母</div>
    </div>
  )
}
