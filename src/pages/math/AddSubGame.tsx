import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { MATH_LEVELS, generateQuestion, generateWrongAnswers, type MathQuestion, type MathLevel } from '@/constants/math-levels'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { ProgressBar } from '@/components/common/ProgressBar'
import { Confetti } from '@/components/common/Confetti'
import { ScoreEffect } from '@/components/common/ScoreEffect'
import { Icon } from '@/components/ui/Icon'
import { useSound } from '@/hooks/useSound'
import { useUserStore } from '@/store/useUserStore'
import { shuffleArray } from '@/utils/random'
import { recordPractice } from '@/services/progress'
import { checkBadges } from '@/utils/badge-checker'

function getLevelsForGroup(group: string | null): MathLevel[] {
  switch (group) {
    case 'add10':
      return MATH_LEVELS.filter(l => l.type === 'add' && l.maxNum <= 10)
    case 'sub10':
      return MATH_LEVELS.filter(l => l.type === 'sub' && l.maxNum <= 10)
    case 'add20':
      return MATH_LEVELS.filter(l => l.type === 'add' && l.maxNum > 10 && l.maxNum <= 20)
    case 'sub20':
      return MATH_LEVELS.filter(l => l.type === 'sub' && l.maxNum > 10 && l.maxNum <= 20)
    case 'mix20':
      return MATH_LEVELS.filter(l => l.ops && l.maxNum <= 20)
    case 'add100':
      return MATH_LEVELS.filter(l => l.type === 'add' && l.maxNum > 20)
    case 'sub100':
      return MATH_LEVELS.filter(l => l.type === 'sub' && l.maxNum > 20)
    case 'mix100':
      return MATH_LEVELS.filter(l => l.ops && l.maxNum > 20)
    case 'mul':
      return MATH_LEVELS.filter(l => l.type === 'mul')
    default:
      return MATH_LEVELS.filter(l => l.type === 'add' || l.type === 'sub')
  }
}

function getGroupTitle(group: string | null): string {
  switch (group) {
    case 'add10': return '10 以内加法'
    case 'sub10': return '10 以内减法'
    case 'add20': return '20 以内加法'
    case 'sub20': return '20 以内减法'
    case 'mix20': return '20 以内加减混合'
    case 'add100': return '100 以内加法'
    case 'sub100': return '100 以内减法'
    case 'mix100': return '连加连减混合'
    case 'mul': return '乘法表练习'
    default: return '加减法闯关'
  }
}

function makeQuestion(level: MathLevel) {
  const question = generateQuestion(level)
  const wrongs = generateWrongAnswers(question.answer, 3)
  return { question, options: shuffleArray([question.answer, ...wrongs], Math.random) }
}

export function AddSubGame() {
  const [searchParams] = useSearchParams()
  const group = searchParams.get('group')

  const levels = useMemo(() => {
    const filtered = getLevelsForGroup(group)
    return filtered.length > 0 ? filtered : [MATH_LEVELS[0]]
  }, [group])

  const title = getGroupTitle(group)

  const [levelIdx, setLevelIdx] = useState(0)
  const [questionIdx, setQuestionIdx] = useState(0)
  const initial = useMemo(() => makeQuestion(levels[0]), [levels])
  const [question, setQuestion] = useState<MathQuestion>(initial.question)
  const [options, setOptions] = useState<number[]>(initial.options)
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)
  const [levelComplete, setLevelComplete] = useState(false)
  const [comboText, setComboText] = useState<string | null>(null)
  const levelStartedAt = useRef(Date.now())
  const { comboCorrect, comboWrong, comboReset } = useSound()
  const { addExp } = useUserStore()

  const level = levels[levelIdx]

  // 从 ?group=add10 切换到 ?group=sub10 时路由组件不会重建，需要手动重置关卡
  useEffect(() => {
    const next = makeQuestion(levels[0])
    setLevelIdx(0)
    setQuestionIdx(0)
    setQuestion(next.question)
    setOptions(next.options)
    setSelected(null)
    setScore(0)
    setStreak(0)
    setLevelComplete(false)
    setShowConfetti(false)
    setComboText(null)
    comboReset()
    levelStartedAt.current = Date.now()
  }, [levels, comboReset])

  const recordLevel = useCallback((correct: number, currentStreak: number) => {
    const duration = Math.round((Date.now() - levelStartedAt.current) / 1000)
    void recordPractice({
      subject: 'math',
      moduleId: 'addsub',
      correct,
      total: level.questionCount,
      duration,
    }).then(() => checkBadges({ mathStreak: currentStreak }))
  }, [level.questionCount])

  const handleSelect = (val: number) => {
    if (selected !== null) return
    setSelected(val)

    const isCorrect = val === question.answer
    const newStreak = isCorrect ? streak + 1 : 0
    const nextScore = isCorrect ? score + 1 : score

    if (isCorrect) {
      const result = comboCorrect()
      if (result) {
        setComboText(result.phrase)
        setTimeout(() => setComboText(null), 1100)
      }
      setScore(nextScore)
      setStreak(newStreak)
      addExp(newStreak >= 5 ? 15 : 10)
      if (newStreak === 10) {
        void checkBadges({ mathStreak: 10 })
      }
    } else {
      comboWrong()
      setStreak(0)
      void import('@/utils/wrongAnswer').then(({ recordWrongAnswer }) =>
        recordWrongAnswer({
          subject: 'math',
          questionType: 'addition',
          question: question.displayText,
          userAnswer: String(val),
          correctAnswer: String(question.answer),
        })
      )
    }

    setTimeout(() => {
      if (questionIdx + 1 >= level.questionCount) {
        setLevelComplete(true)
        setShowConfetti(true)
        recordLevel(nextScore, newStreak)
      } else {
        const next = makeQuestion(level)
        setQuestion(next.question)
        setOptions(next.options)
        setQuestionIdx(i => i + 1)
        setSelected(null)
      }
    }, 1200)
  }

  const startLevel = (index: number) => {
    const nextLevel = levels[index]
    const next = makeQuestion(nextLevel)
    setLevelIdx(index)
    setQuestionIdx(0)
    setQuestion(next.question)
    setOptions(next.options)
    setScore(0)
    setStreak(0)
    setSelected(null)
    setLevelComplete(false)
    setShowConfetti(false)
    setComboText(null)
    comboReset()
    levelStartedAt.current = Date.now()
  }

  const nextLevel = () => {
    if (levelIdx + 1 < levels.length) startLevel(levelIdx + 1)
  }

  if (levelComplete) {
    const hasNext = levelIdx + 1 < levels.length
    return (
      <div className="page tone-math">
        <Confetti fire={showConfetti} />
        <PageHeader kicker="数学 · 闯关" title={title} description={level.name} />
        <Card tape className="result">
          <div className="result__stamp" style={{ animation: 'stampIn 0.5s ease' }}>
            <Icon name="check" size={40} />
          </div>
          <h2 className="result__title">这一关完成了</h2>
          <p className="result__score">{score} / {level.questionCount}</p>
          <p className="result__note">{level.name}{streak >= 5 ? ` · 连续答对 ${streak} 题` : ''}</p>
          <div className="result__actions">
            {hasNext ? (
              <Button onClick={nextLevel} icon={<Icon name="arrowRight" size={16} />}>
                下一关
              </Button>
            ) : (
              <Button onClick={() => startLevel(0)} icon={<Icon name="refresh" size={16} />}>
                从头再来
              </Button>
            )}
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="page tone-math">
      <PageHeader
        kicker="数学 · 闯关"
        title={title}
        description={`${level.name} · 共 ${level.questionCount} 题`}
      >
        <span className="pill pill--tone">第 {levelIdx + 1} / {levels.length} 关</span>
      </PageHeader>

      <div className="row row--between">
        <div className="stat-row">
          <div className="stat">
            <div className="stat__value">{score}</div>
            <div className="stat__label">答对</div>
          </div>
          <div className="stat">
            <div className="stat__value">{streak}</div>
            <div className="stat__label">连对</div>
          </div>
        </div>
        <span className="pill" style={{ color: streak >= 5 ? 'var(--red)' : 'var(--ink-2)' }}>
          {streak >= 5 ? '连对加成 ×1.5' : '连续答对 5 题有加成'}
        </span>
      </div>

      <ProgressBar
        value={questionIdx / level.questionCount}
        segments={level.questionCount}
        label={`第 ${questionIdx + 1} / ${level.questionCount} 题`}
        showPercent
      />

      <Card style={{ position: 'relative', padding: '44px 28px' }}>
        <ScoreEffect trigger={score} points={streak >= 5 ? 15 : 10} />
        <AnimatePresence>
          {comboText && (
            <motion.div
              key={comboText}
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: -4, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              style={{
                position: 'absolute',
                top: 14,
                right: 18,
                color: 'var(--red)',
                fontFamily: 'var(--font-hand)',
                fontSize: 20,
                fontWeight: 700,
              }}
            >
              {comboText}!
            </motion.div>
          )}
        </AnimatePresence>
        <motion.div
          key={`${levelIdx}-${questionIdx}`}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <p className="equation">{question.displayText}</p>
        </motion.div>
      </Card>

      <div className="grid grid--2">
        {options.map((option, index) => {
          let stateClass = ''
          if (selected !== null) {
            if (option === question.answer) stateClass = ' is-correct'
            else if (option === selected) stateClass = ' is-wrong'
            else stateClass = ' is-dim'
          }

          return (
            <motion.button
              key={`${questionIdx}-${index}`}
              type="button"
              whileTap={selected === null ? { scale: 0.98 } : undefined}
              onClick={() => handleSelect(option)}
              disabled={selected !== null}
              className={`option${stateClass}`}
              style={{ justifyContent: 'center', fontFamily: 'var(--font-pinyin)', fontSize: 30 }}
            >
              {option}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
