import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import dayjs from 'dayjs'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { ProgressBar } from '@/components/common/ProgressBar'
import { Confetti } from '@/components/common/Confetti'
import { ScoreEffect } from '@/components/common/ScoreEffect'
import { Icon } from '@/components/ui/Icon'
import { useSound } from '@/hooks/useSound'
import { useUserStore } from '@/store/useUserStore'
import { db } from '@/db'
import { pickRandom, seededRandom, shuffleArray } from '@/utils/random'
import { SPELLING_COMBOS } from '@/constants/pinyin-data'
import { displaySyllable } from '@/utils/pinyin'
import { IDIOMS } from '@/constants/chinese-data'
import { WORDS } from '@/constants/english-data'
import type { ChallengeQuestion, SubjectType } from '@/types'
import { recordPractice } from '@/services/progress'
import { checkBadges } from '@/utils/badge-checker'

const QUESTION_COUNT = 3

function generateDailyQuestions(date: string): ChallengeQuestion[] {
  const rng = seededRandom(date)
  const questions: ChallengeQuestion[] = []

  // 拼音：看到汉字/含义，选音节
  const pinyinCombo = pickRandom(SPELLING_COMBOS, 1, rng)[0]
  const pinyinAnswer = displaySyllable(pinyinCombo)
  const pinyinPool = SPELLING_COMBOS
    .filter((item) => displaySyllable(item) !== pinyinAnswer)
    .map(displaySyllable)
    .filter((value, index, arr) => arr.indexOf(value) === index)
  const pinyinOptions = shuffleArray([pinyinAnswer, ...pickRandom(pinyinPool, 3, rng)], rng)
  questions.push({
    id: 'daily-pinyin',
    subject: 'pinyin',
    question: `「${pinyinCombo.word}」读作哪个音节？`,
    options: pinyinOptions,
    correctIndex: pinyinOptions.indexOf(pinyinAnswer),
    explanation: `${pinyinCombo.word} 读作 ${pinyinAnswer}（${pinyinCombo.meaning}）`,
  })

  // 数学
  const a = Math.floor(rng() * 20) + 5
  const b = Math.floor(rng() * 15) + 1
  const mathAnswer = a + b
  const mathWrongs = uniqueNumbers([mathAnswer + 1, mathAnswer - 2, mathAnswer + 3, mathAnswer + 5], mathAnswer, 3)
  const mathOptions = shuffleArray([String(mathAnswer), ...mathWrongs.map(String)], rng)
  questions.push({
    id: 'daily-math',
    subject: 'math',
    question: `${a} + ${b} = ?`,
    options: mathOptions,
    correctIndex: mathOptions.indexOf(String(mathAnswer)),
    explanation: `${a} + ${b} = ${mathAnswer}`,
  })

  // 英语或语文交替
  if (Math.floor(rng() * 2) === 0) {
    const word = pickRandom(WORDS, 1, rng)[0]
    const wrongWords = pickRandom(WORDS.filter((item) => item.english !== word.english), 3, rng)
    const options = shuffleArray([word.chinese, ...wrongWords.map((item) => item.chinese)], rng)
    questions.push({
      id: 'daily-english',
      subject: 'english',
      question: `“${word.english}” 的中文意思是？`,
      options,
      correctIndex: options.indexOf(word.chinese),
      explanation: `${word.english} = ${word.chinese}`,
    })
  } else {
    const idiom = pickRandom(IDIOMS, 1, rng)[0]
    const wrongIdioms = pickRandom(IDIOMS.filter((item) => item.idiom !== idiom.idiom), 3, rng)
    const answer = idiom.meaning
    const options = shuffleArray([answer, ...wrongIdioms.map((item) => item.meaning)], rng)
    questions.push({
      id: 'daily-chinese',
      subject: 'chinese',
      question: `成语「${idiom.idiom}」是什么意思？`,
      options,
      correctIndex: options.indexOf(answer),
      explanation: answer,
    })
  }

  return questions.slice(0, QUESTION_COUNT)
}

function uniqueNumbers(values: number[], exclude: number, count: number): number[] {
  const result: number[] = []
  for (const value of values) {
    if (value !== exclude && !result.includes(value)) result.push(value)
    if (result.length === count) break
  }
  let offset = 1
  while (result.length < count) {
    const candidate = exclude + offset
    if (!result.includes(candidate)) result.push(candidate)
    offset++
  }
  return result
}

const subjectMeta: Record<SubjectType, { label: string; tone: string }> = {
  pinyin: { label: '拼音', tone: 'tone-pinyin' },
  math: { label: '数学', tone: 'tone-math' },
  chinese: { label: '语文', tone: 'tone-chinese' },
  english: { label: '英语', tone: 'tone-english' },
}

export function DailyChallengePage() {
  const navigate = useNavigate()
  const today = dayjs().format('YYYY-MM-DD')
  const questions = useMemo(() => generateDailyQuestions(today), [today])
  const [currentQ, setCurrentQ] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [answers, setAnswers] = useState<(number | null)[]>(Array(questions.length).fill(null))
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [existingScore, setExistingScore] = useState<number | null>(null)
  const [checkingRecord, setCheckingRecord] = useState(true)
  const [replay, setReplay] = useState(false)
  const startedAt = useRef(Date.now())
  const { comboCorrect, comboWrong } = useSound()
  const { addExp } = useUserStore()

  useEffect(() => {
    let active = true
    void db.dailyChallenges.get(today)
      .then((record) => {
        if (active && record?.completed) setExistingScore(record.score)
      })
      .finally(() => {
        if (active) setCheckingRecord(false)
      })
    return () => { active = false }
  }, [today])

  const persist = useCallback(async (finalScore: number, finalAnswers: (number | null)[], firstAttempt: boolean) => {
    if (firstAttempt) {
      await db.dailyChallenges.put({
        date: today,
        questions,
        answers: finalAnswers,
        completed: true,
        score: finalScore,
      })
      const duration = Math.round((Date.now() - startedAt.current) / 1000)
      await recordPractice({
        subject: 'math',
        moduleId: 'daily',
        correct: finalScore,
        total: questions.length,
        duration,
      })
      await checkBadges({
        dailyChallengeScore: finalScore,
        dailyChallengeTotal: questions.length,
      })
    }
  }, [questions, today])

  const handleSelect = (index: number) => {
    if (selected !== null) return
    const question = questions[currentQ]
    setSelected(index)
    const nextAnswers = [...answers]
    nextAnswers[currentQ] = index
    setAnswers(nextAnswers)

    const correct = index === question.correctIndex
    const nextScore = correct ? score + 1 : score

    if (correct) {
      comboCorrect()
      setScore(nextScore)
      if (!replay) addExp(15)
    } else {
      comboWrong()
    }

    setTimeout(() => {
      if (currentQ + 1 < questions.length) {
        setCurrentQ(value => value + 1)
        setSelected(null)
      } else {
        setFinished(true)
        if (correct && score + 1 === questions.length) setShowConfetti(true)
        void persist(nextScore, nextAnswers, !replay)
      }
    }, 1500)
  }

  const startReplay = () => {
    setReplay(true)
    setCurrentQ(0)
    setSelected(null)
    setAnswers(Array(questions.length).fill(null))
    setScore(0)
    setFinished(false)
    setShowConfetti(false)
    startedAt.current = Date.now()
  }

  if (checkingRecord) {
    return (
      <div className="page">
        <PageHeader kicker="每日 · CHALLENGE" title="每日挑战" description={`${today} · 正在看看今天有没有完成…`} />
        <div className="loading">
          <span className="loading__dot" />
          正在翻开今天的题…
        </div>
      </div>
    )
  }

  if (existingScore !== null && !replay && !finished) {
    return (
      <div className="page">
        <PageHeader
          kicker="每日 · CHALLENGE"
          title="今天的挑战已完成"
          description="每天刷新 3 道跨学科题。已经完成后可以再练一次，但不会重复获得经验。"
        />
        <Card tape className="result">
          <div className="result__stamp" style={{ animation: 'stampIn 0.5s ease' }}>
            <Icon name={existingScore === questions.length ? 'trophy' : 'star'} size={38} />
          </div>
          <h2 className="result__title">{existingScore === questions.length ? '全对！' : '今天完成了'}</h2>
          <p className="result__score">{existingScore} / {questions.length}</p>
          <p className="result__note">{today} · 明天会刷新新的题目</p>
          <div className="result__actions">
            <Button variant="ghost" onClick={startReplay} icon={<Icon name="refresh" size={16} />}>
              再练一次
            </Button>
            <Button onClick={() => navigate('/wrong-book')} icon={<Icon name="book" size={16} />}>
              去错题本
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  if (finished) {
    return (
      <div className="page">
        <Confetti fire={showConfetti} />
        <PageHeader kicker="每日 · CHALLENGE" title="今日挑战完成" description="跨学科的 3 道题，看看今天答得怎么样。" />
        <Card tape className="result">
          <div className="result__stamp" style={{ animation: 'stampIn 0.5s ease' }}>
            <Icon name={score === questions.length ? 'trophy' : 'star'} size={38} />
          </div>
          <h2 className="result__title">{score === questions.length ? '全部答对！' : '明天再来'}</h2>
          <p className="result__score">{score} / {questions.length}</p>
          <p className="result__note">{replay ? '这是练习模式，没有重复计算经验。' : '成绩已经保存到今天。'}</p>
          <div className="result__actions">
            <Button variant="ghost" onClick={startReplay} icon={<Icon name="refresh" size={16} />}>
              再练一次
            </Button>
            <Button onClick={() => navigate('/profile')}>查看档案</Button>
          </div>
        </Card>
      </div>
    )
  }

  const question = questions[currentQ]
  const meta = subjectMeta[question.subject]

  return (
    <div className="page">
      <PageHeader
        kicker="每日 · CHALLENGE"
        title="每日挑战"
        description={`${today} · 每天 3 道跨学科小题${replay ? '（练习模式，不重复获得经验）' : ''}`}
      >
        <span className={`pill pill--tone ${meta.tone}`}>{meta.label}</span>
        <span className="pill">第 {currentQ + 1} / {questions.length} 题</span>
      </PageHeader>

      <ProgressBar value={currentQ / questions.length} segments={questions.length} label={`得分 ${score}`} showPercent />

      <Card tape style={{ position: 'relative', textAlign: 'center', padding: '32px 24px' }}>
        <ScoreEffect trigger={score} points={15} />
        <span className={`pill pill--tone ${meta.tone}`}>{meta.label}</span>
        <motion.p
          key={currentQ}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ fontSize: 22, fontWeight: 800, marginTop: 16 }}
        >
          {question.question}
        </motion.p>
      </Card>

      <div className="stack" style={{ gap: 10 }}>
        {question.options.map((option, index) => {
          let stateClass = ''
          if (selected !== null) {
            if (index === question.correctIndex) stateClass = ' is-correct'
            else if (index === selected) stateClass = ' is-wrong'
            else stateClass = ' is-dim'
          }
          return (
            <button
              key={index}
              type="button"
              className={`option${stateClass}`}
              onClick={() => handleSelect(index)}
              disabled={selected !== null}
              style={question.subject === 'pinyin' ? { fontFamily: 'var(--font-pinyin)', fontSize: 22 } : undefined}
            >
              <span className="option__key">{String.fromCharCode(65 + index)}</span>
              {option}
            </button>
          )
        })}
      </div>

      {selected !== null && (
        <p className="center muted tiny">{question.explanation}</p>
      )}
    </div>
  )
}
