import { useCallback, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { MATH_LEVELS, generateQuestion, generateWrongAnswers, type MathQuestion } from '@/constants/math-levels'
import { PageHeader } from '@/components/ui/PageHeader'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { Confetti } from '@/components/common/Confetti'
import { ScoreEffect } from '@/components/common/ScoreEffect'
import { Icon } from '@/components/ui/Icon'
import { useSound } from '@/hooks/useSound'
import { useUserStore } from '@/store/useUserStore'
import { useTimer } from '@/hooks/useTimer'
import { shuffleArray } from '@/utils/random'
import { recordPractice } from '@/services/progress'
import { checkBadges } from '@/utils/badge-checker'

const TIMED_LEVEL = MATH_LEVELS.find((level) => level.id === 9) ?? MATH_LEVELS[0]

export function TimedChallenge() {
  const [started, setStarted] = useState(false)
  const [question, setQuestion] = useState<MathQuestion | null>(null)
  const [options, setOptions] = useState<number[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [totalAnswered, setTotalAnswered] = useState(0)
  const [finished, setFinished] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const endedRef = useRef(false)
  const { comboCorrect, comboWrong } = useSound()
  const { addExp } = useUserStore()

  const onTimeUp = useCallback(() => {
    if (endedRef.current) return
    endedRef.current = true
    setFinished(true)
    setSelected(null)
    if (score >= 8) setShowConfetti(true)
    if (totalAnswered > 0) {
      void recordPractice({
        subject: 'math',
        moduleId: 'timed',
        correct: score,
        total: totalAnswered,
        duration: 60,
      }).then(() => checkBadges({ mathTimedScore: score }))
    }
  }, [score, totalAnswered])

  const { time, start, reset, formatted } = useTimer({
    initialTime: 60,
    countdown: true,
    onComplete: onTimeUp,
  })

  const genNewQuestion = useCallback(() => {
    if (endedRef.current) return
    const next = generateQuestion(TIMED_LEVEL)
    const wrongs = generateWrongAnswers(next.answer, 3)
    setQuestion(next)
    setOptions(shuffleArray([next.answer, ...wrongs], Math.random))
    setSelected(null)
  }, [])

  const handleStart = () => {
    endedRef.current = false
    setStarted(true)
    setFinished(false)
    setScore(0)
    setTotalAnswered(0)
    setShowConfetti(false)
    setSelected(null)
    reset()
    start()
    genNewQuestion()
  }

  const handleSelect = (val: number) => {
    if (selected !== null || !question || endedRef.current) return
    setSelected(val)
    setTotalAnswered(t => t + 1)

    if (val === question.answer) {
      comboCorrect()
      setScore(s => s + 1)
      addExp(10)
    } else {
      comboWrong()
      void import('@/utils/wrongAnswer').then(({ recordWrongAnswer }) =>
        recordWrongAnswer({
          subject: 'math',
          questionType: 'timed-challenge',
          question: question.displayText,
          userAnswer: String(val),
          correctAnswer: String(question.answer),
        })
      )
    }

    // 限时模式节奏要快：短暂显示对错后立刻换下一题
    setTimeout(genNewQuestion, 320)
  }

  if (!started) {
    return (
      <div className="page tone-math">
        <PageHeader
          kicker="数学 · 挑战"
          title="60 秒速算"
          description="60 秒内答对尽可能多的题。答错不扣分，但会占用时间，所以要快而稳。"
        />
        <Card tape className="result">
          <div className="result__stamp" style={{ animation: 'stampIn 0.5s ease' }}>
            <Icon name="clock" size={38} />
          </div>
          <h2 className="result__title">准备好就开始</h2>
          <p className="result__note">20 以内加减混合题 · 60 秒 · 答对越多越好</p>
          <div className="result__actions">
            <Button size="lg" onClick={handleStart} icon={<Icon name="play" size={18} />}>
              开始挑战
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  if (finished) {
    const accuracy = totalAnswered > 0 ? Math.round((score / totalAnswered) * 100) : 0
    return (
      <div className="page tone-math">
        <Confetti fire={showConfetti} />
        <PageHeader kicker="数学 · 挑战" title="时间到" description="看看这 60 秒的战绩。" />
        <Card tape className="result">
          <div className="result__stamp" style={{ animation: 'stampIn 0.5s ease' }}>
            <Icon name={score >= 15 ? 'trophy' : score >= 10 ? 'star' : 'clock'} size={38} />
          </div>
          <h2 className="result__title">{score >= 15 ? '速算王！' : score >= 10 ? '手速不错' : '再试一次会更快'}</h2>
          <p className="result__score">{score}</p>
          <p className="result__note">共作答 {totalAnswered} 题 · 正确率 {accuracy}%</p>
          <div className="result__actions">
            <Button onClick={handleStart} icon={<Icon name="refresh" size={16} />}>
              再来一次
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="page tone-math">
      <PageHeader
        kicker="数学 · 挑战"
        title="60 秒速算"
        description="答对就换下一题，别停下来。"
      >
        <div className="stat-row">
          <div className="stat">
            <div className="stat__value">{score}</div>
            <div className="stat__label">答对</div>
          </div>
          <div className="stat">
            <div className="stat__value">{totalAnswered}</div>
            <div className="stat__label">已作答</div>
          </div>
        </div>
        <span className={`timer${time <= 10 ? ' is-low' : ''}`}>{formatted}</span>
      </PageHeader>

      {question && (
        <>
          <Card style={{ position: 'relative', padding: '40px 24px' }}>
            <ScoreEffect trigger={score} points={10} />
            <motion.div
              key={totalAnswered}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.12 }}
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
                  key={`${totalAnswered}-${index}`}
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
        </>
      )}
    </div>
  )
}
