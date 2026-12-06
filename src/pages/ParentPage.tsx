import { useEffect, useState } from 'react'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Icon } from '@/components/ui/Icon'
import { useSettingsStore } from '@/store/useSettingsStore'
import { getProgressSummary, type ProgressSummary } from '@/services/progress'
import type { SubjectType } from '@/types'

const subjectLabels: Record<SubjectType, string> = {
  pinyin: '拼音',
  math: '数学',
  chinese: '语文',
  english: '英语',
}

export function ParentPage() {
  const {
    parentPin, setParentPin, dailyTimeLimit, setDailyTimeLimit,
    todayUsedTime, soundEnabled, setSound, volume, setVolume,
  } = useSettingsStore()
  const [pinInput, setPinInput] = useState('')
  const [verified, setVerified] = useState(false)
  const [settingPin, setSettingPin] = useState(!parentPin)
  const [error, setError] = useState('')
  const [summary, setSummary] = useState<ProgressSummary | null>(null)

  useEffect(() => {
    if (!verified) return
    let active = true
    void getProgressSummary().then((data) => {
      if (active) setSummary(data)
    })
    return () => { active = false }
  }, [verified])

  const verify = () => {
    if (pinInput === parentPin) {
      setVerified(true)
      setError('')
    } else {
      setError('PIN 不正确，再试一次。')
      setPinInput('')
    }
  }

  const savePin = () => {
    if (pinInput.length !== 4) return
    setParentPin(pinInput)
    setSettingPin(false)
    setVerified(true)
    setError('')
  }

  if (!verified) {
    return (
      <div className="page">
        <PageHeader
          kicker="家长 · PARENT"
          title="家长模式"
          description="这里可以设置每日时长、声音和查看学习统计。请先验证家长 PIN。"
        />
        <Card tape style={{ maxWidth: 440, width: '100%', margin: '0 auto', textAlign: 'center' }}>
          <div className="result__stamp" style={{ margin: '0 auto 16px' }}>
            <Icon name="lock" size={36} />
          </div>
          <h2 style={{ fontSize: 22 }}>{settingPin ? '设置 4 位 PIN' : '输入 PIN'}</h2>
          <p className="card-note">{settingPin ? '第一次使用，请设置一个只有家长知道的数字。' : '输入正确的 PIN 才能进入设置。'}</p>

          <div className="pin-row" style={{ margin: '22px 0' }}>
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className={`pin-cell${pinInput[index] ? ' is-filled' : ''}`}>
                {pinInput[index] ? '●' : ''}
              </div>
            ))}
          </div>

          <div className="keypad">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, null, 0, 'del'].map((key, index) => (
              <button
                key={index}
                type="button"
                className={`key${key === null ? ' is-blank' : ''}`}
                onClick={() => {
                  setError('')
                  if (key === 'del') setPinInput(value => value.slice(0, -1))
                  else if (key !== null && pinInput.length < 4) setPinInput(value => value + key)
                }}
                aria-label={key === 'del' ? '删除一位' : key === null ? '' : String(key)}
              >
                {key === 'del' ? '←' : key}
              </button>
            ))}
          </div>

          {error && (
            <p style={{ marginTop: 12, color: 'var(--danger)', fontSize: 13, fontWeight: 700 }}>{error}</p>
          )}

          <div style={{ marginTop: 18 }}>
            <Button
              onClick={settingPin ? savePin : verify}
              disabled={pinInput.length < 4}
              block
            >
              {settingPin ? '设置 PIN' : '验证'}
            </Button>
          </div>
        </Card>
      </div>
    )
  }

  const usedMinutes = Math.floor(todayUsedTime / 60)
  const limitMinutes = dailyTimeLimit
  const remaining = limitMinutes > 0 ? Math.max(0, limitMinutes - usedMinutes) : null

  return (
    <div className="page">
      <PageHeader
        kicker="家长 · PARENT"
        title="家长控制面板"
        description="设置每日学习时长、声音，并查看孩子的练习统计。所有数据只保存在这台设备上。"
      >
        <span className="pill">PIN 已验证</span>
      </PageHeader>

      <div className="grid grid--3">
        <Card>
          <p className="tiny muted">今日学习</p>
          <p className="stat__value" style={{ fontSize: 34, marginTop: 6 }}>{usedMinutes}<span style={{ fontSize: 14 }}> 分钟</span></p>
          <p className="tiny muted" style={{ marginTop: 4 }}>
            {limitMinutes > 0 ? `每日上限 ${limitMinutes} 分钟` : '当前未设置上限'}
          </p>
        </Card>
        <Card>
          <p className="tiny muted">剩余时间</p>
          <p className="stat__value" style={{ fontSize: 34, marginTop: 6 }}>
            {remaining === null ? '不限' : `${remaining} 分钟`}
          </p>
          <p className="tiny muted" style={{ marginTop: 4 }}>
            {remaining === 0 ? '已达到上限，学习界面会暂时锁定' : '达到上限后会提示休息'}
          </p>
        </Card>
        <Card>
          <p className="tiny muted">累计练习</p>
          <p className="stat__value" style={{ fontSize: 34, marginTop: 6 }}>{summary?.totalAttempts ?? 0}<span style={{ fontSize: 14 }}> 题</span></p>
          <p className="tiny muted" style={{ marginTop: 4 }}>
            正确率 {summary ? Math.round((summary.totalCorrect / Math.max(summary.totalAttempts, 1)) * 100) : 0}%
          </p>
        </Card>
      </div>

      <Card>
        <h3 className="card-title">每日时长</h3>
        <p className="card-note">到达上限后，学习页会被锁定，家长可以在这里调整或关闭限制。</p>
        <div className="segmented" style={{ marginTop: 14 }}>
          {[0, 30, 45, 60, 90, 120].map((mins) => (
            <button
              key={mins}
              type="button"
              className={`segmented__item${dailyTimeLimit === mins ? ' is-active' : ''}`}
              onClick={() => setDailyTimeLimit(mins)}
            >
              {mins === 0 ? '不限制' : `${mins} 分钟`}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h3 className="card-title">声音</h3>
        <div className="row row--between" style={{ marginTop: 14 }}>
          <div>
            <p style={{ fontWeight: 700 }}>音效与发音</p>
            <p className="tiny muted">关闭后，点击音效和拼音/英语朗读都会静音。</p>
          </div>
          <button
            type="button"
            className={`switch${soundEnabled ? ' is-on' : ''}`}
            onClick={() => setSound(!soundEnabled)}
            aria-label={soundEnabled ? '关闭声音' : '打开声音'}
            aria-pressed={soundEnabled}
          />
        </div>
        <div className="row" style={{ marginTop: 18 }}>
          <span className="tiny muted" style={{ width: 44 }}>音量</span>
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(event) => setVolume(Number(event.target.value))}
            aria-label="音量"
          />
          <span className="tiny mono" style={{ width: 44, textAlign: 'right' }}>{volume}%</span>
        </div>
      </Card>

      <Card>
        <div className="row row--between" style={{ marginBottom: 14 }}>
          <h3 className="card-title">学习统计</h3>
          <span className="section-note">按学科累计</span>
        </div>
        {summary ? (
          <div className="stack" style={{ gap: 10 }}>
            {summary.subjects.map((item) => (
              <div key={item.subject} className="row row--between">
                <span className="pill">{subjectLabels[item.subject]}</span>
                <span className="tiny muted">
                  {item.sessions} 轮 · {item.correct}/{item.attempts} 题 · 正确率 {item.accuracy}%
                </span>
              </div>
            ))}
            <div className="divider" style={{ margin: '6px 0' }} />
            <p className="tiny muted">
              累计学习时长约 {Math.round(summary.totalDuration / 60)} 分钟 · 共 {summary.records} 条练习记录
            </p>
          </div>
        ) : (
          <p className="tiny muted">正在读取学习记录…</p>
        )}
      </Card>

      <Card>
        <h3 className="card-title">安全设置</h3>
        <p className="card-note">修改 PIN 后需要重新验证。</p>
        <div style={{ marginTop: 14 }}>
          <Button
            variant="ghost"
            onClick={() => { setVerified(false); setPinInput(''); setSettingPin(true); setError('') }}
            icon={<Icon name="key" size={16} />}
          >
            修改 PIN
          </Button>
        </div>
      </Card>

      <p className="center tiny muted" style={{ marginTop: 8 }}>
        所有学习数据保存在本机浏览器/应用内，不会上传到服务器。
      </p>
    </div>
  )
}
