import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { Icon, type IconName } from '@/components/ui/Icon'
import { Card } from '@/components/common/Card'

const modules: { id: string; title: string; desc: string; path: string; icon: IconName; meta: string }[] = [
  {
    id: 'alphabet',
    title: '字母学习',
    desc: '26 个字母的大小写、音标和代表单词。',
    path: '/english/alphabet',
    icon: 'layers',
    meta: '26 个字母',
  },
  {
    id: 'words',
    title: '单词构建',
    desc: '从打乱的字母里拼出正确的单词。',
    path: '/english/words',
    icon: 'pencil',
    meta: '70+ 单词',
  },
  {
    id: 'dialog',
    title: '情景对话',
    desc: '在生活场景里选择正确的回答。',
    path: '/english/dialog',
    icon: 'chat',
    meta: '5 个场景',
  },
]

export function EnglishHome() {
  const navigate = useNavigate()

  return (
    <div className="page tone-english">
      <PageHeader
        kicker="英语 · ENGLISH"
        title="Listen, spell, speak"
        description="先认字母，再拼单词，最后在对话里用起来。发音使用本地字母音频和在线词典音频。"
      >
        <span className="pill pill--tone">3 个模块</span>
      </PageHeader>

      <div className="subject-grid">
        {modules.map((module) => (
          <button
            key={module.id}
            type="button"
            className="subject-tile tone-english"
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
        <h3 className="card-title">关于发音</h3>
        <p className="card-note">
          字母和中文内容优先使用本地音频；单词和对话朗读会请求在线词典音频。
          没有网络时，拼写和阅读练习仍然可以正常使用。
        </p>
      </Card>
    </div>
  )
}
