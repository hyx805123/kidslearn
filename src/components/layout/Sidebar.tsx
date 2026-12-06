import { NavLink } from 'react-router-dom'
import { Icon, type IconName } from '@/components/ui/Icon'

const navItems: { path: string; label: string; icon: IconName }[] = [
  { path: '/', label: '首页', icon: 'home' },
  { path: '/pinyin', label: '拼音', icon: 'pinyin' },
  { path: '/math', label: '数学', icon: 'math' },
  { path: '/chinese', label: '语文', icon: 'chinese' },
  { path: '/english', label: '英语', icon: 'english' },
  { path: '/challenge', label: '挑战', icon: 'challenge' },
  { path: '/profile', label: '我的', icon: 'profile' },
]

export function Sidebar() {
  return (
    <nav className="sidebar" aria-label="主导航">
      <div className="side-nav">
        {navItems.map((item) => (
          <NavLink key={item.path} to={item.path} end={item.path === '/'} className={({ isActive }) => `side-link${isActive ? ' is-active' : ''}`}>
            <span className="side-link__icon">
              <Icon name={item.icon} size={19} />
            </span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </div>

      <div className="side-foot">
        每天学一点
        <br />
        慢慢就厉害了
      </div>
    </nav>
  )
}
