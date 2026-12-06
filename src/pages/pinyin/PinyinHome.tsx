import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { SoundButton } from '@/components/ui/SoundButton'
import { Icon, type IconName } from '@/components/ui/Icon'
import { SPELLING_COMBOS } from '@/constants/pinyin-data'
import { displaySyllable } from '@/utils/pinyin'
import { pinyinAudio } from '@/utils/audio'

const modules: {
  id: string
  title: string
  desc: string
  meta: string
  path: string
  icon: IconName
}[] = [
  {
    id: 'initials',
    title: '声母',
    desc: '23 个声母的呼读音、口型提示和例字。',
    meta: '23 个',
    path: '/pinyin/initials',
    icon: 'pinyin',
  },
  {
    id: 'finals',
    title: '韵母',
    desc: '从单韵母到鼻韵母，按口型分组练习。',
    meta: '24 个',
    path: '/pinyin/finals',
    icon: 'layers',
  },
  {
    id: 'whole',
    title: '整体认读',
    desc: '16 个不用拆开拼、要整体记住的音节。',
    meta: '16 个',
    path: '/pinyin/whole',
    icon: 'book',
  },
  {
    id: 'spelling',
    title: '拼读练习',
    desc: '听目标音节，选出声母和韵母，再试着自己拼出来。',
    meta: '10 题',
    path: '/pinyin/spelling',
    icon: 'spark',
  },
]

const demo = SPELLING_COMBOS[0]
const demoWritten = displaySyllable(demo)

export function PinyinHome() {
  const navigate = useNavigate()

  return (
    <div className="page tone-pinyin">
      <PageHeader
        kicker="拼音 · PINYIN"
        title="把声音拼起来"
        description="先认声母和韵母，再练习两段拼读。每一题都可以先听、再拼、最后检查。"
      >
        <Button variant="ghost" size="sm" onClick={() => navigate('/pinyin/quiz')}>
          听音测验
        </Button>
        <Button size="sm" onClick={() => navigate('/pinyin/spelling')} icon={<Icon name="play" size={15} />}>
          开始拼读
        </Button>
      </PageHeader>

      <Card tape>
        <div className="grid grid--2" style={{ alignItems: 'center', gap: 24 }}>
          <div>
            <span className="pill pill--tone">今天的示范</span>
            <h2 style={{ fontSize: 26, marginTop: 10 }}>声母和韵母，碰一下就成了音节</h2>
            <p className="card-note" style={{ marginTop: 8 }}>
              「{demo.word}」读作 {demoWritten}。先读 b，再读 a，最后连起来读 b — a — ba。
              拼读不是背答案，是把两个声音自然滑到一起。
            </p>
            <div className="row" style={{ marginTop: 16 }}>
              <SoundButton
                label="听一听"
                onPlay={() => pinyinAudio.playPinyin(demo.audioKey)}
              />
              <SoundButton
                label="听拼读"
                onPlay={() => pinyinAudio.playBlend(demo.initial ?? 'b', demo.final ?? 'a', demo.audioKey)}
              />
            </div>
          </div>

          <div className="blend-stage">
            <div className="blend-slot is-filled">{demo.initial}</div>
            <span className="blend-op">+</span>
            <div className="blend-slot is-filled">{demo.final}</div>
            <span className="blend-op">=</span>
            <div className="blend-result is-correct" style={{ fontSize: 30 }}>
              {demoWritten}
            </div>
          </div>
        </div>
      </Card>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">按顺序学</h2>
          <span className="section-note">建议每天 5–10 分钟</span>
        </div>

        <div className="subject-grid">
          {modules.map((item) => (
            <button
              key={item.id}
              type="button"
              className="subject-tile tone-pinyin"
              onClick={() => navigate(item.path)}
            >
              <div className="subject-tile__top">
                <span className="subject-tile__icon">
                  <Icon name={item.icon} size={26} />
                </span>
                <div>
                  <h3 className="subject-tile__title">{item.title}</h3>
                  <p className="subject-tile__desc">{item.desc}</p>
                </div>
              </div>
              <div className="subject-tile__meta">
                <span className="pill pill--tone">{item.meta}</span>
                <span className="subject-tile__arrow">
                  <Icon name="arrowRight" size={18} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <Card tint className="card--soft">
        <div className="row row--between" style={{ alignItems: 'flex-start' }}>
          <div>
            <h3 className="card-title">听音测验</h3>
            <p className="card-note">
              不显示汉字，只放一段本地录音。听清楚后，从四个音节里选出你听到的那个。
            </p>
          </div>
          <Button variant="secondary" onClick={() => navigate('/pinyin/quiz')}>
            去测验
          </Button>
        </div>
      </Card>
    </div>
  )
}
