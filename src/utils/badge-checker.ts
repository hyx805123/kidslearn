import { useUserStore } from '@/store/useUserStore'
import { db } from '@/db'
import { audioManager } from '@/utils/audio'
import { viewedCount } from '@/utils/viewed'
import type { SubjectType } from '@/types'

export interface BadgeContext {
  mathStreak?: number
  mathTimedScore?: number
  dailyChallengeScore?: number
  dailyChallengeTotal?: number
}

/**
 * 检查并授予徽章。
 * 除了当前这一轮的上下文，也会读取 IndexedDB 里的累计练习数据和“看过”记录。
 */
export async function checkBadges(context: BadgeContext = {}): Promise<string[]> {
  const store = useUserStore.getState()
  const { level, consecutiveDays } = store
  const earned: string[] = []

  const has = (id: string) => useUserStore.getState().badges.some((badge) => badge.id === id)

  const award = async (id: string, subject: SubjectType | 'general') => {
    if (has(id)) return
    const isNew = await store.earnBadge(id, subject)
    if (isNew) {
      earned.push(id)
      audioManager.play('badge')
    }
  }

  // 通用
  await award('first_login', 'general')
  if (consecutiveDays >= 3) await award('streak_3', 'general')
  if (consecutiveDays >= 7) await award('streak_7', 'general')
  if (consecutiveDays >= 30) await award('streak_30', 'general')
  if (level >= 5) await award('level_5', 'general')
  if (level >= 10) await award('level_10', 'general')

  // 每日挑战
  if (
    context.dailyChallengeScore !== undefined &&
    context.dailyChallengeTotal !== undefined &&
    context.dailyChallengeTotal > 0
  ) {
    await award('challenge_first', 'general')
    if (context.dailyChallengeScore === context.dailyChallengeTotal) {
      await award('challenge_perfect', 'general')
    }
  } else {
    const completed = await db.dailyChallenges.filter((record) => record.completed).count()
    if (completed > 0) await award('challenge_first', 'general')
  }

  // 累计练习数据
  const progress = await db.subjectProgress.toArray()
  const byId = (id: string) => progress.find((item) => item.id === id)

  const pinyinSpelling = byId('pinyin:spelling')
  const pinyinQuiz = byId('pinyin:quiz')
  const mathAddSub = byId('math:addsub')
  const englishWords = byId('english:words')
  const englishDialog = byId('english:dialog')

  // 拼音
  if (viewedCount('initials') >= 23) await award('pinyin_initials', 'pinyin')
  if (viewedCount('finals') >= 24) await award('pinyin_finals', 'pinyin')
  if ((pinyinSpelling?.totalCorrect ?? 0) >= 50) await award('pinyin_spelling', 'pinyin')
  if ((pinyinQuiz?.totalAttempts ?? 0) >= 20 && (pinyinQuiz?.accuracy ?? 0) >= 90) {
    await award('pinyin_master', 'pinyin')
  }

  // 数学
  if ((mathAddSub?.sessions ?? 0) >= 1) await award('math_addsub', 'math')
  if ((mathAddSub?.sessions ?? 0) >= 10) await award('math_master', 'math')
  if ((context.mathStreak ?? 0) >= 10) await award('math_streak10', 'math')
  if ((context.mathTimedScore ?? 0) >= 15) await award('math_speed', 'math')

  // 语文
  const strokeCount = viewedCount('chinese-strokes')
  const idiomCount = viewedCount('chinese-idioms')
  const poemCount = viewedCount('chinese-poems')
  if (strokeCount >= 10) await award('chinese_stroke10', 'chinese')
  if (strokeCount >= 30) await award('chinese_stroke50', 'chinese')
  if (idiomCount >= 10) await award('chinese_idiom10', 'chinese')
  if (poemCount >= 10) await award('chinese_poem10', 'chinese')
  if (strokeCount >= 30 && idiomCount >= 10 && poemCount >= 10) {
    await award('chinese_master', 'chinese')
  }

  // 英语
  if (viewedCount('alphabet') >= 26) await award('english_alphabet', 'english')
  if ((englishWords?.totalCorrect ?? 0) >= 20) await award('english_words20', 'english')
  if ((englishWords?.totalCorrect ?? 0) >= 50) await award('english_words50', 'english')
  if ((englishDialog?.sessions ?? 0) >= 5) await award('english_dialog', 'english')
  if ((englishWords?.totalAttempts ?? 0) >= 20 && (englishWords?.accuracy ?? 0) >= 90) {
    await award('english_master', 'english')
  }

  return earned
}

/**
 * 授予徽章并播放音效（用于在页面中直接调用）
 */
export async function awardBadgeWithEffect(
  badgeId: string,
  subject: SubjectType | 'general',
) {
  const { earnBadge } = useUserStore.getState()
  const isNew = await earnBadge(badgeId, subject)
  if (isNew) {
    audioManager.play('badge')
  }
  return isNew
}
