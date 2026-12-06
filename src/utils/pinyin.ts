import { FINALS, INITIALS, QUIZ_SYLLABLES, SPELLING_COMBOS, type SyllableCard } from '@/constants/pinyin-data'
import { pickRandom, shuffleArray } from '@/utils/random'

const TONE_MARKS: Record<string, [string, string, string, string, string]> = {
  a: ['a', 'ā', 'á', 'ǎ', 'à'],
  o: ['o', 'ō', 'ó', 'ǒ', 'ò'],
  e: ['e', 'ē', 'é', 'ě', 'è'],
  i: ['i', 'ī', 'í', 'ǐ', 'ì'],
  u: ['u', 'ū', 'ú', 'ǔ', 'ù'],
  ü: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ'],
}

/**
 * 给不带声调的拼音加声调符号。
 * 规则：a、o、e 优先；iu 标在 u 上；ui 标在 i 上；其余标在主要元音上。
 */
export function applyTone(plain: string, tone: number): string {
  if (tone < 1 || tone > 4) return plain
  const letters = plain.replace(/v/g, 'ü').split('')
  const index = toneIndex(letters)
  if (index === -1) return plain
  const vowel = letters[index] as keyof typeof TONE_MARKS
  const marked = TONE_MARKS[vowel]?.[tone]
  if (!marked) return plain
  letters[index] = marked
  return letters.join('')
}

function toneIndex(letters: string[]): number {
  const find = (v: string) => letters.indexOf(v)
  const a = find('a')
  if (a !== -1) return a
  const o = find('o')
  if (o !== -1) return o
  const e = find('e')
  if (e !== -1) return e
  const iu = letters.join('').indexOf('iu')
  if (iu !== -1) return iu + 1
  const ui = letters.join('').indexOf('ui')
  if (ui !== -1) return ui + 1
  const ü = find('ü')
  if (ü !== -1) return ü
  const i = find('i')
  if (i !== -1) return i
  const u = find('u')
  if (u !== -1) return u
  return -1
}

export function toneName(tone: number): string {
  return ['轻声', '一声', '二声', '三声', '四声'][tone] ?? ''
}

export function displaySyllable(card: SyllableCard): string {
  return applyTone(card.plain, card.tone)
}

/* -------------------------------------------------------------------------- */
/*  出题                                                                      */
/* -------------------------------------------------------------------------- */

export interface SpellingExercise {
  target: SyllableCard
  initials: string[]
  finals: string[]
}

export function createSpellingSession(count = 10, rng: () => number = Math.random): SpellingExercise[] {
  const targets = pickRandom(SPELLING_COMBOS, Math.min(count, SPELLING_COMBOS.length), rng)
  return targets.map((target) => ({
    target,
    initials: buildInitialChoices(target.initial ?? '', 4, rng),
    finals: buildFinalChoices(target.final ?? '', 4, rng),
  }))
}

function buildInitialChoices(correct: string, count: number, rng: () => number): string[] {
  const pool = INITIALS.map((item) => item.char).filter((char) => char !== correct)
  const distractors = pickRandom(pool, count - 1, rng)
  return shuffleArray([correct, ...distractors], rng)
}

function buildFinalChoices(correct: string, count: number, rng: () => number): string[] {
  const pool = FINALS.map((item) => item.char).filter((char) => char !== correct)
  const distractors = pickRandom(pool, count - 1, rng)
  return shuffleArray([correct, ...distractors], rng)
}

export interface QuizExercise {
  target: SyllableCard
  options: string[]
}

export function createQuizSession(count = 10, rng: () => number = Math.random): QuizExercise[] {
  const targets = pickRandom(QUIZ_SYLLABLES, Math.min(count, QUIZ_SYLLABLES.length), rng)
  return targets.map((target) => {
    const answer = displaySyllable(target)
    const pool = QUIZ_SYLLABLES
      .filter((item) => item.id !== target.id)
      .map(displaySyllable)
      .filter((written, index, arr) => written !== answer && arr.indexOf(written) === index)
    const distractors = pickRandom(pool, 3, rng)
    return { target, options: shuffleArray([answer, ...distractors], rng) }
  })
}

/**
 * 拼读提示：告诉孩子这个音由哪两部分组成。
 */
export function blendHint(card: SyllableCard): string {
  if (card.kind === 'whole' || !card.initial || !card.final) {
    return '这是一个整体认读音节，要一口气读出来。'
  }
  return `${card.initial} — ${card.final} — ${displaySyllable(card)}`
}
