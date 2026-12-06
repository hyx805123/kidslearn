import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { ProgressBar } from '@/components/common/ProgressBar'
import { Icon, type IconName } from '@/components/ui/Icon'
import { useUserStore } from '@/store/useUserStore'
import { BADGES } from '@/constants/badges'

const shortcuts: { id: string; title: string; desc: string; path: string; icon: IconName }[] = [
  { id: 'wrong', title: '错题本', desc: '看看做错的题', path: '/wrong-book', icon: 'book' },
  { id: 'challenge', title: '每日挑战', desc: '今天的三道题', path: '/challenge', icon: 'target' },
  { id: 'english', title: '英语角', desc: '字母、单词和对话', path: '/english', icon: 'english' },
  { id: 'parent', title: '家长模式', desc: '时长与声音设置', path: '/parent', icon: 'lock' },
]

export function ProfilePage() {
  const { nickname, level, totalExp, levelInfo, badges, consecutiveDays, setNickname } = useUserStore()
  const info = levelInfo()
  const navigate = useNavigate()

  const [editOpen, setEditOpen] = useState(false)
  const [editValue, setEditValue] = useState('')

  const earnedIds = new Set(badges.map((badge) => badge.id))

  const openEdit = () => {
    setEditValue(nickname)
    setEditOpen(true)
  }

  const saveNickname = () => {
    const trimmed = editValue.trim()
    if (!trimmed) return
    setNickname(trimmed)
    setEditOpen(false)
  }

  return (
    <div className="page">
      <PageHeader
        kicker="我的 · PROFILE"
        title="学习档案"
        description="经验、等级、连续打卡和徽章都在这一页。昵称可以自己改。"
      >
        <span className="pill">Lv.{level}</span>
      </PageHeader>

      <Card tape>
        <div className="row" style={{ gap: 20, alignItems: 'center' }}>
          <div
            style={{
              width: 86,
              height: 86,
              flex: '0 0 86px',
              display: 'grid',
              placeItems: 'center',
              borderRadius: '50%',
              background: 'var(--red)',
              border: '1.5px solid var(--ink)',
              color: '#fff',
              fontSize: 36,
              fontWeight: 800,
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            {nickname[0]}
          </div>

          <div style={{ minWidth: 0 }}>
            <div className="row" style={{ gap: 8 }}>
              <h2 style={{ fontSize: 26 }}>{nickname}</h2>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={openEdit}
                aria-label="修改昵称"
              >
                <Icon name="pencil" size={14} />
                修改
              </button>
            </div>
            <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>
              Lv.{level} · 连续学习 {consecutiveDays} 天
            </p>
          </div>

          <div className="stat-row" style={{ marginLeft: 'auto' }}>
            <div className="stat">
              <div className="stat__value">{totalExp}</div>
              <div className="stat__label">总经验</div>
            </div>
            <div className="stat">
              <div className="stat__value">{badges.length}</div>
              <div className="stat__label">徽章</div>
            </div>
          </div>
        </div>
      </Card>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">快捷入口</h2>
          <span className="section-note">常用功能放在这里</span>
        </div>
        <div className="module-grid">
          {shortcuts.map((item) => (
            <button
              key={item.id}
              type="button"
              className="module-card"
              onClick={() => navigate(item.path)}
            >
              <span className="module-card__icon">
                <Icon name={item.icon} size={20} />
              </span>
              <span>
                <span className="module-card__title">{item.title}</span>
                <span className="module-card__desc">{item.desc}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      <Card>
        <div className="row row--between" style={{ marginBottom: 12 }}>
          <h3 className="card-title">等级进度</h3>
          <span className="pill">{info.currentExp} / {info.expNeeded} XP</span>
        </div>
        <ProgressBar
          value={info.progress}
          tone="pinyin"
          height={14}
          label={`Lv.${level} → Lv.${level + 1}`}
          showPercent
        />
        <p className="card-note" style={{ marginTop: 8 }}>
          还需要 {Math.max(0, info.expNeeded - info.currentExp)} 经验升级。答对一题通常获得 10 经验，连续答对 5 题以上获得 15。
        </p>
      </Card>

      <Card>
        <div className="row row--between" style={{ marginBottom: 16 }}>
          <h3 className="card-title">徽章收集</h3>
          <span className="section-note">{earnedIds.size} / {BADGES.length}</span>
        </div>
        <div className="badge-grid">
          {BADGES.map((badge) => {
            const earned = earnedIds.has(badge.id)
            return (
              <div key={badge.id} className={`badge-stamp${earned ? ' is-earned' : ''}`}>
                <span className="badge-stamp__icon">{badge.icon}</span>
                <p className="badge-stamp__name">{badge.name}</p>
                {!earned && <p className="badge-stamp__lock">未解锁</p>}
              </div>
            )
          })}
        </div>
      </Card>

      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="修改昵称">
        <div className="stack">
          <input
            type="text"
            value={editValue}
            onChange={(event) => setEditValue(event.target.value.slice(0, 8))}
            maxLength={8}
            autoFocus
            placeholder="输入 1–8 个字"
            style={{
              width: '100%',
              padding: '12px 14px',
              fontSize: 18,
              textAlign: 'center',
              background: 'var(--card)',
              border: '1.5px solid var(--ink)',
              borderRadius: 10,
              outline: 'none',
            }}
            onKeyDown={(event) => { if (event.key === 'Enter') saveNickname() }}
          />
          <p className="tiny muted center">
            {editValue.trim().length === 0 ? '昵称不能为空' : `${editValue.trim().length} / 8`}
          </p>
          <div className="row" style={{ justifyContent: 'center' }}>
            <Button variant="ghost" onClick={() => setEditOpen(false)}>取消</Button>
            <Button onClick={saveNickname} disabled={!editValue.trim()}>保存</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
