import { WHOLE_SYLLABLES } from '@/constants/pinyin-data'
import { LetterStudyPage } from './LetterStudyPage'

export function WholeLearn() {
  return (
    <LetterStudyPage
      kicker="拼音 · 整体认读"
      title="16 个整体认读音节"
      description="这些音节要整体记住，不要拆成声母和韵母去拼。先听，再跟着读。"
      letters={WHOLE_SYLLABLES}
      tone="chinese"
      viewedKind="whole"
    />
  )
}
