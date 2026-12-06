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
import { SPELLING_COMBOS } from '@/constants/pinyin-data'
import {
  blendHint,
  createSpellingSession,
  displaySyllable,
  toneName,
  type SpellingExercise,
} from '@/utils/pinyin'
import { pinyinAudio } from '@/utils/audio'
import { useSound } from '@/hooks/useSound'
import { useUserStore } from '@/store/useUserStore'
import { recordPractice } from '@/services/progress'
import { checkBadges } from '@/utils/badge-checker'

const ROUND_SIZE = 10

type CheckState = 'idle' | 'correct' | 'wrong'

export function SpellingGame() {
  const navigate = useNavigate()
  const [session, setSession] = useState<SpellingExercise[]>(() => createSpellingSession(ROUND_SIZE))
  const [index, setIndex] = useState(0)
  const [pickedInitial, setPickedInitial] = useState<string | null>(null)
  const [pickedFinal, setPickedFinal] = useState<string | null>(null)
  const [checkState, setCheckState] = useState<CheckState>('idle')
  const [attempts, setAttempts] = useState(0)
  const [wrongCount, setWrongCount] = useState(0)
  const [score, setScore] = useState(0)
  const [firstTryCorrect, setFirstTryCorrect] = useState(0)
  const [streak, setStreak] = useState(0)
  const [finished, setFinished] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [comboText, setComboText] = useState<string | null>(null)
  const startedAt = useRef(Date.now())
  const { play, comboCorrect, comboWrong, comboReset } = useSound()
  const { addExp } = useUserStore()

  const exercise = session[index]
  const target = exercise.target
  const written = displaySyllable(target)
  const built = pickedInitial && pickedFinal ? `${pickedInitial}${pickedFinal}` : ''
  const showHint = attempts >= 2 && checkState !== 'correct'

  const resetSelection = () => {
    setPickedInitial(null)
    setPickedFinal(null)
    setCheckState('idle')
    setAttempts(0)
  }

  const startNewRound = () => {
    setSession(createSpellingSession(ROUND_SIZE))
    setIndex(0)
    setScore(0)
    setFirstTryCorrect(0)
    setStreak(0)
    setWrongCount(0)
    setFinished(false)
    setShowConfetti(false)
    setComboText(null)
    resetSelection()
    comboReset()
    startedAt.current = Date.now()
  }

  const finishRound = useCallback((firstTryScore: number) => {
    setFinished(true)
    setShowConfetti(firstTryScore >= Math.ceil(ROUND_SIZE * 0.8))
    const duration = Math.round((Date.now() - startedAt.current) / 1000)
    void recordPractice({
      subject: 'pinyin',
      moduleId: 'spelling',
      correct: firstTryScore,
      total: ROUND_SIZE,
      duration,
    }).then(() => checkBadges())
  }, [])

  const advance = useCallback((firstTryScore: number) => {
    if (index + 1 >= session.length) {
      finishRound(firstTryScore)
      return
    }
    setIndex((value) => value + 1)
    resetSelection()
  }, [finishRound, index, session.length])

  const chooseInitial = (letter: string) => {
    if (checkState !== 'idle') return
    setPickedInitial(letter)
    play('click')
    pinyinAudio.playPinyin(letter)
  }

  const chooseFinal = (letter: string) => {
    if (checkState !== 'idle') return
    setPickedFinal(letter)
    play('click')
    pinyinAudio.playPinyin(letter)
  }

  const tryBlend = () => {
    if (!pickedInitial || !pickedFinal) return
    const combo = SPELLING_COMBOS.find(
      (item) => item.initial === pickedInitial && item.final === pickedFinal,
    )
    pinyinAudio.playBlend(pickedInitial, pickedFinal, combo?.audioKey)
  }

  const checkAnswer = () => {
    if (!pickedInitial || !pickedFinal || checkState !== 'idle') return

    if (pickedInitial === target.initial && pickedFinal === target.final) {
      const newStreak = streak + 1
      const firstTry = attempts === 0 ? firstTryCorrect + 1 : firstTryCorrect
      setCheckState('correct')
      setStreak(newStreak)
      setScore((value) => value + 1)
      setFirstTryCorrect(firstTry)
      addExp(newStreak >= 5 ? 15 : 10)
      const combo = comboCorrect()
      if (combo) {
        setComboText(combo.phrase)
        setTimeout(() => setComboText(null), 1100)
      }
      pinyinAudio.playBlend(target.initial ?? '', target.final ?? '', target.audioKey)
      setTimeout(() => advance(firstTry), 1500)
    } else {
      const nextAttempts = attempts + 1
      setCheckState('wrong')
      setStreak(0)
      setAttempts(nextAttempts)
      setWrongCount((value) => value + 1)
      comboWrong()
      setTimeout(() => {
        setCheckState('idle')
        setPickedInitial(null)
        setPickedFinal(null)
      }, 900)
    }
  }

  if (finished) {
    const accuracy = Math.round((firstTryCorrect / ROUND_SIZE) * 100)
    return (
      <div className="page tone-pinyin">
        <Confetti fire={showConfetti} />
        <PageHeader kicker="拼音 · 拼读练习" title="本轮完成" description="拼错没有关系，听一听、再试一次就会越来越顺。" />
        <Card tape className="result">
          <div className="result__stamp" style={{ animation: 'stampIn 0.5s ease' }}>
            <Icon name="trophy" size={38} />
          </div>
          <h2 className="result__title">{accuracy >= 80 ? '拼得很稳！' : '再练一轮会更好'}</h2>
          <p className="result__score">{score} / {ROUND_SIZE}</p>
          <p className="result__note">
            一次拼对 {firstTryCorrect} 题 · 拼错 {wrongCount} 次
          </p>
          <div className="result__actions">
            <Button variant="ghost" onClick={startNewRound} icon={<Icon name="refresh" size={16} />}>
              再来一轮
            </Button>
            <Button onClick={() => navigate('/pinyin/quiz')}>去听音测验</Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="page tone-pinyin">
      <PageHeader
        kicker="拼音 · 拼读练习"
        title="把声母和韵母拼起来"
        description="先听目标音节，再从两排字母里选出声母和韵母。拿不准的时候，先点「试拼」听一听。"
      >
        <span className="pill pill--tone">第 {index + 1} / {session.length} 题</span>
        <Button variant="ghost" size="sm" onClick={startNewRound} icon={<Icon name="refresh" size={15} />}>
          换一组
        </Button>
      </PageHeader>

      <ProgressBar
        value={index / session.length}
        segments={session.length}
        label={`得分 ${score}`}
        showPercent
      />

      <Card tape style={{ position: 'relative' }}>
        <ScoreEffect trigger={score} points={streak >= 5 ? 15 : 10} />
        <AnimatePresence>
          {comboText && (
            <motion.div
              key={comboText}
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: -6, scale: 1 }}
              exit={{ opacity: 0, y: -24 }}
              style={{
                position: 'absolute',
                top: 14,
                right: 18,
                color: 'var(--red)',
                fontFamily: 'var(--font-hand)',
                fontSize: 20,
                fontWeight: 700,
                pointerEvents: 'none',
              }}
            >
              {comboText}!
            </motion.div>
          )}
        </AnimatePresence>

        <div className="word-card">
          <div className="word-card__glyph">{target.word}</div>
          <div className="word-card__body">
            <span className="pill">{toneName(target.tone)}</span>
            <h2 className="word-card__title" style={{ marginTop: 6 }}>
              {written}
            </h2>
            <p className="word-card__meta">{target.meaning}</p>
            <div className="row" style={{ marginTop: 12 }}>
              <SoundButton label="听音节" onPlay={() => pinyinAudio.playPinyin(target.audioKey)} />
              <SoundButton
                label="听拼读"
                onPlay={() =>
                  pinyinAudio.playBlend(target.initial ?? '', target.final ?? '', target.audioKey)
                }
              />
            </div>
          </div>
        </div>

        <div className="divider" style={{ margin: '22px 0' }} />

        <div className="blend-stage" aria-label="拼读区">
          <button
            type="button"
            className={`blend-slot${pickedInitial ? ' is-filled' : ''}`}
            onClick={() => { if (checkState === 'idle') setPickedInitial(null) }}
            aria-label={pickedInitial ? `已选声母 ${pickedInitial}，点击清除` : '声母空位'}
          >
            {pickedInitial ?? '声母'}
          </button>
          <span className="blend-op">+</span>
          <button
            type="button"
            className={`blend-slot${pickedFinal ? ' is-filled' : ''}`}
            onClick={() => { if (checkState === 'idle') setPickedFinal(null) }}
            aria-label={pickedFinal ? `已选韵母 ${pickedFinal}，点击清除` : '韵母空位'}
          >
            {pickedFinal ?? '韵母'}
          </button>
          <span className="blend-op">=</span>
          <div className={`blend-result${checkState === 'correct' ? ' is-correct' : ''}${checkState === 'wrong' ? ' is-wrong' : ''}`}>
            {checkState === 'correct' ? written : built || '?'}
          </div>
        </div>

        <div className="row" style={{ justifyContent: 'center', marginTop: 20 }}>
          <Button
            variant="secondary"
            onClick={tryBlend}
            disabled={!pickedInitial || !pickedFinal}
            icon={<Icon name="sound" size={16} />}
          >
            试拼
          </Button>
          <Button onClick={checkAnswer} disabled={!pickedInitial || !pickedFinal || checkState === 'correct'}>
            检查
          </Button>
        </div>

        <div style={{ marginTop: 16, minHeight: 42, textAlign: 'center' }}>
          <AnimatePresence mode="wait">
            {checkState === 'correct' && (
              <motion.div
                key="ok"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ color: 'var(--success)', fontWeight: 800 }}
              >
                拼对了！{target.initial} + {target.final} = {written}
              </motion.div>
            )}
            {checkState === 'wrong' && (
              <motion.div
                key="bad"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ color: 'var(--danger)', fontWeight: 800 }}
              >
                还差一点，再试一次。
              </motion.div>
            )}
            {checkState === 'idle' && showHint && (
              <motion.div
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="pinyin-tip"
                style={{ textAlign: 'left' }}
              >
                提示：先看正确的声母和韵母是哪两个。{blendHint(target)}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Card>

      <div className="grid grid--2">
        <Card>
          <div className="row row--between" style={{ marginBottom: 12 }}>
            <h3 className="card-title">选声母</h3>
            <span className="section-note">点一下听声音</span>
          </div>
          <div className="letter-tray">
            {exercise.initials.map((letter) => (
              <button
                key={letter}
                type="button"
                className={`letter-chip${pickedInitial === letter ? ' is-picked' : ''}`}
                onClick={() => chooseInitial(letter)}
                disabled={checkState !== 'idle'}
                style={showHint && letter === target.initial ? { borderColor: 'var(--green)', color: 'var(--green)' } : undefined}
                aria-pressed={pickedInitial === letter}
              >
                {letter}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <div className="row row--between" style={{ marginBottom: 12 }}>
            <h3 className="card-title">选韵母</h3>
            <span className="section-note">拼完记得试拼</span>
          </div>
          <div className="letter-tray">
            {exercise.finals.map((letter) => (
              <button
                key={letter}
                type="button"
                className={`letter-chip${pickedFinal === letter ? ' is-picked' : ''}`}
                onClick={() => chooseFinal(letter)}
                disabled={checkState !== 'idle'}
                style={showHint && letter === target.final ? { borderColor: 'var(--green)', color: 'var(--green)' } : undefined}
                aria-pressed={pickedFinal === letter}
              >
                {letter}
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}
