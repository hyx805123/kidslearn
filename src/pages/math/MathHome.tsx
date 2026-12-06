import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { PageHeader } from '@/components/ui/PageHeader'
import { Icon, type IconName } from '@/components/ui/Icon'

const ageGroups: {
  age: string
  label: string
  modules: { id: string; name: string; desc: string; path: string; icon: IconName }[]
}[] = [
  {
    age: '4–5 岁',
    label: '幼儿园',
    modules: [
      { id: 'add10', name: '10 以内加法', desc: '1 + 2 = ?', path: '/math/addsub?group=add10', icon: 'math' },
      { id: 'sub10', name: '10 以内减法', desc: '5 − 3 = ?', path: '/math/addsub?group=sub10', icon: 'math' },
    ],
  },
  {
    age: '6–7 岁',
    label: '一年级',
    modules: [
      { id: 'add20', name: '20 以内加法', desc: '进位加法', path: '/math/addsub?group=add20', icon: 'math' },
      { id: 'sub20', name: '20 以内减法', desc: '退位减法', path: '/math/addsub?group=sub20', icon: 'math' },
      { id: 'mix20', name: '20 以内加减混合', desc: '三个数一起算', path: '/math/addsub?group=mix20', icon: 'layers' },
    ],
  },
  {
    age: '7–8 岁',
    label: '二年级',
    modules: [
      { id: 'add100', name: '100 以内加法', desc: '两位数加法', path: '/math/addsub?group=add100', icon: 'math' },
      { id: 'sub100', name: '100 以内减法', desc: '两位数减法', path: '/math/addsub?group=sub100', icon: 'math' },
      { id: 'mix100', name: '连加连减', desc: '连续运算', path: '/math/addsub?group=mix100', icon: 'layers' },
      { id: 'mul', name: '乘法表', desc: '九九乘法口诀', path: '/math/addsub?group=mul', icon: 'grid' },
    ],
  },
  {
    age: '综合',
    label: '挑战模式',
    modules: [
      { id: 'timed', name: '60 秒速算', desc: '限时挑战', path: '/math/timed', icon: 'clock' },
    ],
  },
]

export function MathHome() {
  const navigate = useNavigate()

  return (
    <div className="page tone-math">
      <PageHeader
        kicker="数学 · MATH"
        title="选一组适合你的题"
        description="按年龄和难度分组。每一关 10–12 道题，答对会获得经验，连续答对还有加成。"
      >
        <span className="pill pill--tone">5 个难度阶段</span>
      </PageHeader>

      {ageGroups.map((group, groupIndex) => (
        <motion.section
          key={group.age}
          className="section"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: groupIndex * 0.05 }}
        >
          <div className="section-head">
            <div className="row" style={{ gap: 8 }}>
              <span className="pill pill--tone">{group.age}</span>
              <h2 className="section-title" style={{ fontSize: 18 }}>{group.label}</h2>
            </div>
          </div>

          <div className="module-grid">
            {group.modules.map((module) => (
              <button
                key={module.id}
                type="button"
                className="module-card"
                onClick={() => navigate(module.path)}
              >
                <span className="module-card__icon">
                  <Icon name={module.icon} size={20} />
                </span>
                <span>
                  <span className="module-card__title">{module.name}</span>
                  <span className="module-card__desc">{module.desc}</span>
                </span>
              </button>
            ))}
          </div>
        </motion.section>
      ))}
    </div>
  )
}
