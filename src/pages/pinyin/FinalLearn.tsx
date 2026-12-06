import { FINALS } from '@/constants/pinyin-data'
import { LetterStudyPage } from './LetterStudyPage'

export function FinalLearn() {
  return (
    <LetterStudyPage
      kicker="拼音 · 韵母"
      title="24 个韵母"
      description="单韵母、复韵母、鼻韵母分开练。注意口型的变化，复韵母要一口气滑过去。"
      letters={FINALS}
      tone="pinyin"
      viewedKind="finals"
    />
  )
}
