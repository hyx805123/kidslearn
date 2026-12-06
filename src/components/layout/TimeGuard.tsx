import { useLocation, useNavigate } from 'react-router-dom'
import { useSettingsStore } from '@/store/useSettingsStore'
import { Icon } from '@/components/ui/Icon'
import { Button } from '@/components/common/Button'

/**
 * 每日时长限制。到达上限后覆盖学习界面，但保留家长模式入口。
 */
export function TimeGuard() {
  const { dailyTimeLimit, todayUsedTime } = useSettingsStore()
  const navigate = useNavigate()
  const location = useLocation()

  const limitSeconds = dailyTimeLimit * 60
  const reached = limitSeconds > 0 && todayUsedTime >= limitSeconds
  if (!reached || location.pathname === '/parent') return null

  const usedMinutes = Math.max(1, Math.round(todayUsedTime / 60))

  return (
    <div className="guard" role="dialog" aria-modal="true" aria-labelledby="guard-title">
      <div className="guard__card">
        <div className="result__stamp" style={{ margin: '0 auto', animation: 'stampIn 0.5s ease' }}>
          <Icon name="lock" size={36} />
        </div>
        <h2 className="guard__title" id="guard-title">
          今天就学到这里
        </h2>
        <p className="guard__text">
          已经学习 {usedMinutes} 分钟，达到今天设定的 {dailyTimeLimit} 分钟上限。
          <br />
          休息一下，看看远处，明天再继续。
        </p>
        <div className="result__actions">
          <Button variant="ghost" onClick={() => navigate('/parent')} icon={<Icon name="key" size={16} />}>
            家长解锁
          </Button>
        </div>
        <p className="tiny muted" style={{ marginTop: 14 }}>
          家长可以在「家长模式」里调整每日时长或关闭限制。
        </p>
      </div>
    </div>
  )
}
