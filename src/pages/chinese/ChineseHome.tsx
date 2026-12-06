import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { Icon, type IconName } from '@/components/ui/Icon'
import { Card } from '@/components/common/Card'

const modules: { id: string; title: string; desc: string; path: string; icon: IconName; meta: string }[] = [
  {
    id: 'stroke',
    title: '汉字笔顺',
    desc: '看笔顺动画，也可以在田字格里自己写一遍。',
    path: '/chinese/stroke',
    icon: 'brush',
    meta: '30 个常用字',
  },
  {
    id: 'idiom',
    title: '成语故事',
    desc: '每个成语都有一个故事，先读故事再记意思。',
    path: '/chinese/idiom',
    icon: 'book',
    meta: '10 个成语',
  },
  {
    id: 'poetry',
    title: '古诗诵读',
    desc: '带拼音和译文，可以逐句跟读。',
    path: '/chinese/poetry',
    icon: 'layers',
    meta: '10 首古诗',
  },
]

export function ChineseHome() {
  const navigate = useNavigate()

  return (
    <div className="page tone-chinese">
      <PageHeader
        kicker="语文 · CHINESE"
        title="读一读，写一写"
        description="汉字笔顺、成语故事和古诗放在一起。先看，再读，最后试着写。"
      >
        <span className="pill pill--tone">3 个模块</span>
      </PageHeader>

      <div className="subject-grid">
        {modules.map((module) => (
          <button
            key={module.id}
            type="button"
            className="subject-tile tone-chinese"
            onClick={() => navigate(module.path)}
          >
            <div className="subject-tile__top">
              <span className="subject-tile__icon">
                <Icon name={module.icon} size={26} />
              </span>
              <div>
                <h3 className="subject-tile__title">{module.title}</h3>
                <p className="subject-tile__desc">{module.desc}</p>
              </div>
            </div>
            <div className="subject-tile__meta">
              <span className="pill pill--tone">{module.meta}</span>
              <span className="subject-tile__arrow">
                <Icon name="arrowRight" size={18} />
              </span>
            </div>
          </button>
        ))}
      </div>

      <Card tint className="card--soft">
        <h3 className="card-title">阅读顺序</h3>
        <p className="card-note">
          先看笔顺，知道字怎么写；再读成语故事，积累词语；最后读古诗，感受节奏。
          每读完一个内容，都会记到「看过」里。
        </p>
      </Card>
    </div>
  )
}
