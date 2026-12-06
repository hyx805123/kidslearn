import { useCallback, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { ProgressBar } from '@/components/common/ProgressBar'
import { Confetti } from '@/components/common/Confetti'
import { ScoreEffect } from '@/components/common/ScoreEffect'
import { SoundButton } from '@/components/ui/SoundButton'
import { Icon } from '@/components/ui/Icon'
import { createQuizSession, displaySyllable, toneName, type QuizExercise } from '@/utils/pinyin'
import { pinyinAudio } from '@/utils/audio'
import { useSound } from '@/hooks/useSound'
import { useUserStore } from '@/store/useUserStore'
import { recordPractice } from '@/services/progress'
import { checkBadges } from '@/utils/badge-checker'

const ROUND_SIZE = 10

export function PinyinQuiz() {
  const navigate = useNavigate()
  const [session, setSession] = useState<QuizExercise[]>(() => createQuizSession(ROUND_SIZE))
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [score, setScore] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [finished, setFinished] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const startedAt = useRef(Date.now())
  const { comboCorrect, comboWrong } = useSound()
  const { addExp } = useUserStore()

  const exercise = session[index]
  const target = exercise.target
  const answer = displaySyllable(target)
  const answered = selected !== null
  const isCorrect = selected === answer

  const startNewRound = () => {
    setSession(createQuizSession(ROUND_SIZE))
    setIndex(0)
    setSelected(null)
    setScore(0)
    setWrongCount(0)
    setFinished(false)
    setShowConfetti(false)
    startedAt.current = Date.now()
  }

  const finishRound = useCallback((finalScore: number) => {
    setFinished(true)
    setShowConfetti(finalScore >= Math.ceil(ROUND_SIZE * 0.8))
    const duration = Math.round((Date.now() - startedAt.current) / 1000)
    void recordPractice({
      subject: 'pinyin',
      moduleId: 'quiz',
      correct: finalScore,
      total: ROUND_SIZE,
      duration,
    }).then(() => checkBadges())
  }, [])

  const advance = useCallback((nextScore: number) => {
    if (index + 1 >= session.length) {
      finishRound(nextScore)
      return
    }
    setIndex((value) => value + 1)
    setSelected(null)
  }, [finishRound, index, session.length])

  const choose = (option: string) => {
    if (answered) return
    setSelected(option)
    if (option === answer) {
      comboCorrect()
      setScore((value) => value + 1)
      addExp(10)
      setTimeout(() => advance(score + 1), 1200)
    } else {
      comboWrong()
      setWrongCount((value) => value + 1)
      setTimeout(() => advance(score), 1700)
    }
  }

  const playTarget = () => pinyinAudio.playPinyin(target.audioKey)

  if (finished) {
    const accuracy = Math.round((score / ROUND_SIZE) * 100)
    return (
      <div className="page tone-pinyin">
        <Confetti fire={showConfetti} />
        <PageHeader kicker="拼音 · 听音测验" title="测验完成" description="听音选音节，练的是耳朵和音节之间的对应关系。" />
        <Card tape className="result">
          <div className="result__stamp" style={{ animation: 'stampIn 0.5s ease' }}>
            <Icon name={accuracy >= 80 ? 'trophy' : 'star'} size={38} />
          </div>
          <h2 className="result__title">{accuracy >= 80 ? '耳朵很灵！' : '多听几遍会更准'}</h2>
          <p className="result__score">{score} / {ROUND_SIZE}</p>
          <p className="result__note">正确率 {accuracy}% · 答错 {wrongCount} 题</p>
          <div className="result__actions">
            <Button variant="ghost" onClick={startNewRound} icon={<Icon name="refresh" size={16} />}>
              再测一次
            </Button>
            <Button onClick={() => navigate('/pinyin/spelling')}>去拼读练习</Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="page tone-pinyin">
      <PageHeader
        kicker="拼音 · 听音测验"
        title="听一听，选出这个音节"
        description="每道题只播放录音，先听完整，再从四个音节里选择。答完会显示例字。"
      >
        <span className="pill pill--tone">第 {index + 1} / {session.length} 题</span>
        <Button variant="ghost" size="sm" onClick={startNewRound} icon={<Icon name="refresh" size={15} />}>
          换一组
        </Button>
      </PageHeader>

      <ProgressBar value={index / session.length} segments={session.length} label={`得分 ${score}`} showPercent />

      <Card tape style={{ position: 'relative', textAlign: 'center', padding: '36px 24px' }}>
        <ScoreEffect trigger={score} points={10} />
        <p className="section-note">点一下播放，可以反复听</p>
        <div style={{ margin: '18px 0 10px' }}>
          <SoundButton label="播放录音" onPlay={playTarget} />
        </div>
        <div
          style={{
            fontFamily: 'var(--font-pinyin)',
            fontSize: 52,
            fontWeight: 800,
            lineHeight: 1.1,
            color: answered ? 'var(--ink)' : 'var(--rule-strong)',
          }}
          aria-live="polite"
        >
          {answered ? answer : '? ?'}
        </div>
        <AnimatePresence>
          {answered && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="card-note"
              style={{ marginTop: 8 }}
            >
              {toneName(target.tone)} · 「{target.word}」{target.meaning}
            </motion.p>
          )}
        </AnimatePresence>
      </Card>

      <div className="grid grid--2">
        {exercise.options.map((option, optionIndex) => {
          let stateClass = ''
          if (answered) {
            if (option === answer) stateClass = ' is-correct'
            else if (option === selected) stateClass = ' is-wrong'
            else stateClass = ' is-dim'
          }

          return (
            <button
              key={option}
              type="button"
              className={`option${stateClass}`}
              onClick={() => choose(option)}
              disabled={answered}
              style={{ fontFamily: 'var(--font-pinyin)', fontSize: 24 }}
            >
              <span className="option__key">{String.fromCharCode(65 + optionIndex)}</span>
              {option}
            </button>
          )
        })}
      </div>

      {answered && (
        <div className="row" style={{ justifyContent: 'center' }}>
          <Button variant="ghost" size="sm" onClick={playTarget} icon={<Icon name="sound" size={16} />}>
            再听一次
          </Button>
          <span className="pill" style={{ color: isCorrect ? 'var(--success)' : 'var(--danger)' }}>
            {isCorrect ? '答对了' : `正确答案：${answer}`}
          </span>
        </div>
      )}
    </div>
  )
}
