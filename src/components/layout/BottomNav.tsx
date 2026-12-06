import { NavLink } from 'react-router-dom'
import { Icon, type IconName } from '@/components/ui/Icon'

const navItems: { path: string; label: string; icon: IconName }[] = [
  { path: '/', label: '首页', icon: 'home' },
  { path: '/pinyin', label: '拼音', icon: 'pinyin' },
  { path: '/math', label: '数学', icon: 'math' },
  { path: '/chinese', label: '语文', icon: 'chinese' },
  { path: '/english', label: '英语', icon: 'english' },
  { path: '/profile', label: '我的', icon: 'profile' },
]

export function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="底部导航">
      {navItems.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          end={item.path === '/'}
          className={({ isActive }) => `bottom-link${isActive ? ' is-active' : ''}`}
        >
          <Icon name={item.icon} size={21} />
          <span>{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
