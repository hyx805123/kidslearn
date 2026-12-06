import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useUserStore } from '@/store/useUserStore'
import { Button } from '@/components/common/Button'
import { Card } from '@/components/common/Card'
import { Icon, type IconName } from '@/components/ui/Icon'
import { Mascot } from '@/components/ui/Mascot'

const subjects: {
  id: string
  title: string
  desc: string
  path: string
  icon: IconName
  tone: string
  tags: string[]
}[] = [
  {
    id: 'pinyin',
    title: '拼音王国',
    desc: '从声母韵母开始，把两个声音拼成一个音节。',
    path: '/pinyin',
    icon: 'pinyin',
    tone: 'tone-pinyin',
    tags: ['23 声母', '24 韵母', '拼读练习'],
  },
  {
    id: 'math',
    title: '数学乐园',
    desc: '按年龄分组练习加减法、乘法表和限时速算。',
    path: '/math',
    icon: 'math',
    tone: 'tone-math',
    tags: ['加减法', '乘法表', '60 秒速算'],
  },
  {
    id: 'chinese',
    title: '语文天地',
    desc: '看汉字笔顺、读成语故事、背经典古诗。',
    path: '/chinese',
    icon: 'chinese',
    tone: 'tone-chinese',
    tags: ['汉字笔顺', '成语', '古诗'],
  },
  {
    id: 'english',
    title: '英语角',
    desc: '认字母、拼单词，在情景对话里练习开口。',
    path: '/english',
    icon: 'english',
    tone: 'tone-english',
    tags: ['26 字母', '单词拼写', '情景对话'],
  },
]

export function HomePage() {
  const navigate = useNavigate()
  const { nickname, level, consecutiveDays } = useUserStore()

  return (
    <div className="page">
      <section className="hero">
        <div>
          <p className="hero__kicker">今天也要学一点</p>
          <h1 className="hero__title">
            你好，<em>{nickname}</em>
          </h1>
          <p className="hero__desc">
            {consecutiveDays > 1
              ? `已经连续学习 ${consecutiveDays} 天了。今天想从哪一页开始？`
              : '挑一个学科，做几道小题，或者去拼读工作台听一听。'}
          </p>

          <div className="row" style={{ marginTop: 14 }}>
            <span className="pill pill--solid">Lv.{level}</span>
            <span className="pill">连续 {consecutiveDays} 天</span>
          </div>

          <div className="hero__actions">
            <Button onClick={() => navigate('/challenge')} icon={<Icon name="challenge" size={16} />}>
              每日挑战
            </Button>
            <Button variant="secondary" onClick={() => navigate('/pinyin/spelling')} icon={<Icon name="pinyin" size={16} />}>
              去拼读
            </Button>
          </div>
        </div>

        <div className="hero__side">
          <Mascot size={190} />
        </div>
      </section>

      <button type="button" className="ticket" onClick={() => navigate('/challenge')}>
        <span className="ticket__icon">
          <Icon name="target" size={28} />
        </span>
        <span>
          <span className="ticket__title">每日挑战</span>
          <span className="ticket__desc">3 道跨学科小题，今天刷新了吗？</span>
        </span>
        <span className="ticket__arrow">
          <Icon name="arrowRight" size={20} />
        </span>
      </button>

      <section className="section">
        <div className="section-head">
          <h2 className="section-title">选择学科</h2>
          <span className="section-note">每个学科都可以单独练习</span>
        </div>

        <div className="subject-grid">
          {subjects.map((subject, index) => (
            <motion.button
              key={subject.id}
              type="button"
              className={`subject-tile ${subject.tone}`}
              onClick={() => navigate(subject.path)}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <div className="subject-tile__top">
                <span className="subject-tile__icon">
                  <Icon name={subject.icon} size={28} />
                </span>
                <div>
                  <h3 className="subject-tile__title">{subject.title}</h3>
                  <p className="subject-tile__desc">{subject.desc}</p>
                </div>
              </div>
              <div className="subject-tile__meta">
                {subject.tags.map((tag) => (
                  <span key={tag} className="pill">
                    {tag}
                  </span>
                ))}
                <span className="subject-tile__arrow">
                  <Icon name="arrowRight" size={18} />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      <Card tint className="card--soft">
        <div className="row row--between" style={{ alignItems: 'flex-start' }}>
          <div>
            <h3 className="card-title">今天的小目标</h3>
            <p className="card-note">
              先听一组拼音，再做 10 道数学题。做完后去「我的」看看经验条有没有往前走。
            </p>
          </div>
          <Button variant="ghost" onClick={() => navigate('/profile')}>
            查看进度
          </Button>
        </div>
      </Card>
    </div>
  )
}
