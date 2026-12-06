import { create } from 'zustand'
import { db } from '@/db'
import type { BadgeRecord, LevelInfo, SubjectType } from '@/types'
import { calcLevel } from '@/utils/experience'
import { daysBetween, todayKey } from '@/utils/date'

interface UserState {
  nickname: string
  avatarId: number
  totalExp: number
  level: number
  consecutiveDays: number
  badges: BadgeRecord[]
  loaded: boolean
  levelInfo: () => LevelInfo
  addExp: (amount: number) => void
  setNickname: (name: string) => void
  loadFromDB: () => Promise<void>
  saveToDB: () => Promise<void>
  earnBadge: (id: string, subject: SubjectType | 'general') => Promise<boolean>
}

function toLevelInfo(totalExp: number): LevelInfo {
  const level = calcLevel(totalExp)
  return {
    level: level.level,
    currentExp: level.currentExp,
    expNeeded: level.expNeeded,
    progress: Math.min(level.currentExp / level.expNeeded, 1),
  }
}

export const useUserStore = create<UserState>((set, get) => ({
  nickname: '小学霸',
  avatarId: 1,
  totalExp: 0,
  level: 1,
  consecutiveDays: 1,
  badges: [],
  loaded: false,

  levelInfo: () => toLevelInfo(get().totalExp),

  addExp: (amount: number) => {
    if (amount <= 0) return
    const totalExp = get().totalExp + amount
    set({ totalExp, level: calcLevel(totalExp).level })
    void get().saveToDB()
  },

  setNickname: (name: string) => {
    const trimmed = name.trim()
    if (!trimmed || trimmed.length > 8) return
    set({ nickname: trimmed })
    void get().saveToDB()
  },

  loadFromDB: async () => {
    const profile = await db.userProfile.get('default')
    const badges = await db.badges.toArray()
    if (!profile) {
      set({ loaded: true })
      return
    }

    // 连续打卡：昨天来过就 +1，断一天就重新从 1 开始
    const today = todayKey()
    let consecutiveDays = profile.consecutiveDays
    if (profile.lastLoginDate !== today) {
      const diff = daysBetween(profile.lastLoginDate, today)
      consecutiveDays = diff === 1 ? profile.consecutiveDays + 1 : 1
      await db.userProfile.update('default', {
        lastLoginDate: today,
        consecutiveDays,
      })
    }

    const level = calcLevel(profile.totalExp).level
    set({
      nickname: profile.nickname,
      avatarId: profile.avatarId,
      totalExp: profile.totalExp,
      level,
      consecutiveDays,
      badges,
      loaded: true,
    })
  },

  saveToDB: async () => {
    const { nickname, avatarId, totalExp, level, consecutiveDays } = get()
    const existing = await db.userProfile.get('default')
    await db.userProfile.put({
      id: 'default',
      nickname,
      avatarId,
      totalExp,
      level,
      // 保留第一次创建时间，不再每次保存都重置
      createdAt: existing?.createdAt ?? new Date(),
      lastLoginDate: todayKey(),
      consecutiveDays,
    })
  },

  earnBadge: async (id: string, subject: SubjectType | 'general') => {
    const existing = get().badges.find((badge) => badge.id === id)
    if (existing) return false
    const badge: BadgeRecord = { id, earnedAt: new Date(), subject }
    await db.badges.put(badge)
    set((state) =>
      state.badges.some((item) => item.id === id)
        ? state
        : { badges: [...state.badges, badge] },
    )
    return true
  },
}))
