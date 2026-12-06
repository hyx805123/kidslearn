import { useUserStore } from '@/store/useUserStore'
import { ProgressBar } from '@/components/common/ProgressBar'
import { useNavigate, useLocation } from 'react-router-dom'

export function TopBar() {
  const { nickname, level, levelInfo } = useUserStore()
  const info = levelInfo()
  const navigate = useNavigate()
  const location = useLocation()

  const getPageTitle = () => {
    const path = location.pathname
    if (path === '/') return '首页'
    if (path.startsWith('/pinyin')) return '拼音王国'
    if (path.startsWith('/math')) return '数学乐园'
    if (path.startsWith('/chinese')) return '语文天地'
    if (path.startsWith('/english')) return '英语角'
    if (path === '/profile') return '个人中心'
    if (path === '/challenge') return '每日挑战'
    if (path === '/parent') return '家长模式'
    if (path === '/wrong-book') return '错题本'
    return 'KidsLearn'
  }

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <button
          type="button"
          className="brand"
          onClick={() => navigate('/')}
          style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
          aria-label="返回首页"
        >
          <span className="brand__mark">拼</span>
          <span className="brand__text">
            <span className="brand__name">小小练习本</span>
            <span className="brand__sub">KidsLearn</span>
          </span>
        </button>

        <div className="topbar__spacer" />
        <span className="topbar__page">{getPageTitle()}</span>
        <div className="topbar__spacer" />

        <div className="topbar__level">
          <span className="topbar__level-num">{level}</span>
          <div>
            <div className="topbar__level-text">
              Lv.{level} · {nickname}
            </div>
            <div className="topbar__xp">
              <ProgressBar value={info.progress} height={7} />
            </div>
          </div>
        </div>

        <button
          type="button"
          className="topbar__avatar"
          onClick={() => navigate('/profile')}
          aria-label="打开个人中心"
        >
          {nickname[0]}
        </button>
      </div>
    </header>
  )
}
