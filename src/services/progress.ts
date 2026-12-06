import { db } from '@/db'
import type { LearningRecord, SubjectProgress, SubjectType } from '@/types'
import { todayKey } from '@/utils/date'

export interface PracticeInput {
  subject: SubjectType
  moduleId: string
  correct: number
  total: number
  duration?: number
  expEarned?: number
}

/**
 * 记录一轮练习：写入学习记录，并累计学科进度。
 * 这是一处数据汇总入口，页面不再各自拼装 LearningRecord。
 */
export async function recordPractice(input: PracticeInput): Promise<SubjectProgress> {
  const now = new Date()
  const {
    subject,
    moduleId,
    correct,
    total,
    duration = 0,
    expEarned = correct * 10,
  } = input

  const record: LearningRecord = {
    date: todayKey(now),
    subject,
    moduleId,
    duration,
    questionsAttempted: total,
    questionsCorrect: correct,
    expEarned,
    timestamp: now,
  }
  await db.learningRecords.add(record)

  const id = `${subject}:${moduleId}`
  const existing = await db.subjectProgress.get(id)

  const totalAttempts = (existing?.totalAttempts ?? 0) + total
  const totalCorrect = (existing?.totalCorrect ?? 0) + correct
  const sessions = (existing?.sessions ?? 0) + 1
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0
  const bestScore = Math.max(existing?.bestScore ?? 0, correct)
  const bestAccuracy = Math.max(existing?.bestAccuracy ?? 0, accuracy)

  const progress: SubjectProgress = {
    id,
    subject,
    moduleId,
    completedLessons: existing?.completedLessons ?? [],
    currentLesson: sessions + 1,
    accuracy,
    totalAttempts,
    totalCorrect,
    bestScore,
    bestAccuracy,
    sessions,
    lastPracticeAt: now,
  }
  await db.subjectProgress.put(progress)
  return progress
}

export interface SubjectSummary {
  subject: SubjectType
  attempts: number
  correct: number
  accuracy: number
  sessions: number
  duration: number
}

export interface ProgressSummary {
  subjects: SubjectSummary[]
  totalAttempts: number
  totalCorrect: number
  totalDuration: number
  records: number
}

const SUBJECTS: SubjectType[] = ['pinyin', 'math', 'chinese', 'english']

export async function getProgressSummary(): Promise<ProgressSummary> {
  const records = await db.learningRecords.toArray()
  const map = new Map<SubjectType, SubjectSummary>()
  SUBJECTS.forEach((subject) => {
    map.set(subject, { subject, attempts: 0, correct: 0, accuracy: 0, sessions: 0, duration: 0 })
  })

  let totalAttempts = 0
  let totalCorrect = 0
  let totalDuration = 0

  records.forEach((record) => {
    const summary = map.get(record.subject)
    if (!summary) return
    summary.attempts += record.questionsAttempted
    summary.correct += record.questionsCorrect
    summary.sessions += 1
    summary.duration += record.duration
    totalAttempts += record.questionsAttempted
    totalCorrect += record.questionsCorrect
    totalDuration += record.duration
  })

  const subjects = Array.from(map.values()).map((summary) => ({
    ...summary,
    accuracy: summary.attempts > 0 ? Math.round((summary.correct / summary.attempts) * 100) : 0,
  }))

  return {
    subjects,
    totalAttempts,
    totalCorrect,
    totalDuration,
    records: records.length,
  }
}
