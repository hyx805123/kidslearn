import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { DIALOGS } from '@/constants/english-data'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Icon } from '@/components/ui/Icon'
import { useSound } from '@/hooks/useSound'
import { useUserStore } from '@/store/useUserStore'
import { cdnTTS } from '@/utils/audio'
import { recordPractice } from '@/services/progress'
import { checkBadges } from '@/utils/badge-checker'

export function DialogScene() {
  const [sceneIdx, setSceneIdx] = useState(0)
  const [lineIdx, setLineIdx] = useState(0)
  const [selectedOption, setSelectedOption] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [completed, setCompleted] = useState(false)
  const startedAt = useRef(Date.now())
  const { comboCorrect, comboWrong, comboReset } = useSound()
  const { addExp } = useUserStore()

  const scene = DIALOGS[sceneIdx]
  const line = scene.lines[lineIdx]
  const scorable = scene.lines.filter((item) => item.options).length

  const finishScene = (finalScore: number) => {
    setCompleted(true)
    const duration = Math.round((Date.now() - startedAt.current) / 1000)
    void recordPractice({
      subject: 'english',
      moduleId: 'dialog',
      correct: finalScore,
      total: Math.max(scorable, 1),
      duration,
    }).then(() => checkBadges())
  }

  const handleOptionSelect = (idx: number) => {
    if (selectedOption !== null) return
    setSelectedOption(idx)

    const isCorrect = line.correctOption !== undefined && idx === line.correctOption
    const nextScore = isCorrect ? score + 1 : score

    if (isCorrect) {
      comboCorrect()
      setScore(nextScore)
      addExp(10)
      if (line.options) {
        setTimeout(() => {
          cdnTTS.speakEnglish(line.options![idx])
        }, 500)
      }
    } else {
      comboWrong()
      if (line.options && line.correctOption !== undefined) {
        void import('@/utils/wrongAnswer').then(({ recordWrongAnswer }) =>
          recordWrongAnswer({
            subject: 'english',
            questionType: 'dialog',
            question: line.english,
            userAnswer: line.options![idx],
            correctAnswer: line.options![line.correctOption!],
          })
        )
      }
    }

    setTimeout(() => {
      if (lineIdx + 1 < scene.lines.length) {
        setLineIdx(value => value + 1)
        setSelectedOption(null)
      } else {
        finishScene(nextScore)
      }
    }, 1400)
  }

  const nextScene = () => {
    setSceneIdx(value => (value + 1) % DIALOGS.length)
    setLineIdx(0)
    setSelectedOption(null)
    setCompleted(false)
    setScore(0)
    comboReset()
    startedAt.current = Date.now()
  }

  const resetScene = () => {
    setLineIdx(0)
    setSelectedOption(null)
    setCompleted(false)
    setScore(0)
    startedAt.current = Date.now()
  }

  if (completed) {
    return (
      <div className="page tone-english">
        <PageHeader kicker="英语 · 对话" title="对话完成" description={scene.titleChinese} />
        <Card tape className="result">
          <div className="result__stamp" style={{ animation: 'stampIn 0.5s ease' }}>
            <Icon name="chat" size={38} />
          </div>
          <h2 className="result__title">{score === scorable ? '回答得很自然' : '再练一次会更顺'}</h2>
          <p className="result__score">{score} / {scorable}</p>
          <p className="result__note">{scene.title} · {scene.titleChinese}</p>
          <div className="result__actions">
            <Button variant="ghost" onClick={resetScene} icon={<Icon name="refresh" size={16} />}>
              重新练习
            </Button>
            <Button onClick={nextScene} icon={<Icon name="arrowRight" size={16} />}>
              下一场景
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  return (
    <div className="page tone-english">
      <PageHeader
        kicker="英语 · 对话"
        title={scene.title}
        description={`${scene.titleChinese} · 第 ${lineIdx + 1} / ${scene.lines.length} 句`}
      >
        <span className="pill pill--tone">得分 {score}</span>
      </PageHeader>

      <Card>
        <div style={{ marginBottom: 8 }}>
          {scene.lines.slice(0, lineIdx + 1).map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: item.speaker === 'A' ? -12 : 12 }}
              animate={{ opacity: 1, x: 0 }}
              className={`chat-row${item.speaker === 'B' ? ' is-b' : ''}`}
            >
              <div className="chat-bubble">
                <p className="chat-bubble__en">{item.english}</p>
                <p className="chat-bubble__zh">{item.chinese}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </Card>

      {line.options && (
        <Card tint>
          <p className="card-note" style={{ marginBottom: 12 }}>选择正确的回答：</p>
          <div className="stack" style={{ gap: 8 }}>
            {line.options.map((option, index) => {
              let stateClass = ''
              if (selectedOption !== null) {
                if (index === line.correctOption) stateClass = ' is-correct'
                else if (index === selectedOption) stateClass = ' is-wrong'
                else stateClass = ' is-dim'
              }
              return (
                <button
                  key={index}
                  type="button"
                  className={`option${stateClass}`}
                  onClick={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                >
                  <span className="option__key">{String.fromCharCode(65 + index)}</span>
                  {option}
                </button>
              )
            })}
          </div>
        </Card>
      )}

      {!line.options && (
        <div className="row" style={{ justifyContent: 'center' }}>
          <Button
            variant="accent"
            onClick={() => {
              if (lineIdx + 1 < scene.lines.length) setLineIdx(value => value + 1)
              else finishScene(score)
            }}
            icon={<Icon name="arrowRight" size={16} />}
          >
            继续
          </Button>
        </div>
      )}
    </div>
  )
}
