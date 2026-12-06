import { useNavigate } from 'react-router-dom'
import { PageHeader } from '@/components/ui/PageHeader'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Mascot } from '@/components/ui/Mascot'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="page">
      <PageHeader kicker="404" title="这一页还没有写" description="可能是链接写错了，或者这个功能还没做出来。" />
      <Card tape className="result">
        <Mascot size={150} />
        <h2 className="result__title">翻到空白页了</h2>
        <p className="result__note">回到首页，挑一个学科继续吧。</p>
        <div className="result__actions">
          <Button onClick={() => navigate('/')}>回到首页</Button>
        </div>
      </Card>
    </div>
  )
}
