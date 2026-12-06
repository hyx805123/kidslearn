import { useCallback, useEffect, useState } from 'react'
import dayjs from 'dayjs'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Icon } from '@/components/ui/Icon'
import {
  deleteWrongAnswer,
  getWrongAnswerCount,
  getWrongAnswers,
  markAsReviewed,
} from '@/utils/wrongAnswer'
import type { SubjectType, WrongAnswer } from '@/types'

const subjectMeta: Record<SubjectType, { label: string; tone: string }> = {
  pinyin: { label: '拼音', tone: 'tone-pinyin' },
  math: { label: '数学', tone: 'tone-math' },
  chinese: { label: '语文', tone: 'tone-chinese' },
  english: { label: '英语', tone: 'tone-english' },
}

const filters: { id: 'all' | SubjectType | 'reviewed'; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'pinyin', label: '拼音' },
  { id: 'math', label: '数学' },
  { id: 'chinese', label: '语文' },
  { id: 'english', label: '英语' },
  { id: 'reviewed', label: '已掌握' },
]

export function WrongBookPage() {
  const [items, setItems] = useState<WrongAnswer[]>([])
  const [filter, setFilter] = useState<'all' | SubjectType | 'reviewed'>('all')
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    let list: WrongAnswer[]
    if (filter === 'reviewed') {
      list = await getWrongAnswers({ reviewed: true })
    } else if (filter === 'all') {
      list = await getWrongAnswers({ reviewed: false })
    } else {
      list = (await getWrongAnswers({ subject: filter })).filter((item) => !item.reviewed)
    }
    setItems(list)
    setCount(await getWrongAnswerCount())
    setLoading(false)
  }, [filter])

  useEffect(() => {
    void load()
  }, [load])

  const handleReviewed = async (id: number) => {
    await markAsReviewed(id)
    await load()
  }

  const handleDelete = async (id: number) => {
    await deleteWrongAnswer(id)
    await load()
  }

  return (
    <div className="page">
      <PageHeader
        kicker="复习 · 错题本"
        title="做错的题，再看一眼"
        description="错题本会自动收集答错的题目。弄明白后点「已掌握」，它就不会再来打扰你。"
      >
        <span className="pill">累计 {count} 条</span>
      </PageHeader>

      <div className="segmented" role="tablist" aria-label="按学科筛选错题">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={filter === item.id}
            className={`segmented__item${filter === item.id ? ' is-active' : ''}`}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loading">
          <span className="loading__dot" />
          正在整理错题…
        </div>
      ) : items.length === 0 ? (
        <Card tape className="empty">
          <div style={{ marginBottom: 10, display: 'flex', justifyContent: 'center' }}>
            <Icon name="check" size={34} />
          </div>
          这里空空的。{filter === 'reviewed' ? '还没有标记为已掌握的题。' : '继续保持，答错的题会自动出现在这里。'}
        </Card>
      ) : (
        <div className="stack" style={{ gap: 12 }}>
          {items.map((item) => {
            const meta = subjectMeta[item.subject]
            return (
              <div key={item.id} className={`wrong-item ${meta.tone}`}>
                <div className="wrong-item__body">
                  <div className="row" style={{ marginBottom: 6 }}>
                    <span className="pill pill--tone">{meta.label}</span>
                    <span className="wrong-item__time">
                      {dayjs(item.timestamp).format('MM-DD HH:mm')}
                    </span>
                  </div>
                  <p className="wrong-item__q">{item.question}</p>
                  <div className="wrong-item__a">
                    <span>你的答案：<b>{item.userAnswer}</b></span>
                    <span>正确答案：<i>{item.correctAnswer}</i></span>
                  </div>
                </div>
                <div className="stack" style={{ gap: 6 }}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => item.id !== undefined && handleReviewed(item.id)}
                    icon={<Icon name="check" size={14} />}
                  >
                    已掌握
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => item.id !== undefined && handleDelete(item.id)}
                    icon={<Icon name="trash" size={14} />}
                  >
                    删除
                  </Button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
