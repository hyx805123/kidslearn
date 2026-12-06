import { INITIALS } from '@/constants/pinyin-data'
import { LetterStudyPage } from './LetterStudyPage'

export function InitialLearn() {
  return (
    <LetterStudyPage
      kicker="拼音 · 声母"
      title="23 个声母"
      description="先听清楚每个声母的呼读音，再看一眼例字。点击字母卡片就能直接播放。"
      letters={INITIALS}
      tone="pinyin"
      viewedKind="initials"
    />
  )
}
