import { Component, type ReactNode } from 'react'
import { Icon } from '@/components/ui/Icon'
import { Mascot } from '@/components/ui/Mascot'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback

      return (
        <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24 }}>
          <div className="guard__card">
            <Mascot size={150} />
            <h2 className="guard__title">哎呀，页面卡住了</h2>
            <p className="guard__text">
              别担心，刷新一下就能继续。学习记录都还在本机。
            </p>
            <div className="result__actions">
              <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
                <Icon name="refresh" size={16} />
                刷新页面
              </button>
            </div>
            {import.meta.env.DEV && this.state.error && (
              <details style={{ marginTop: 20, textAlign: 'left' }}>
                <summary className="tiny muted" style={{ cursor: 'pointer' }}>
                  开发者信息
                </summary>
                <pre
                  style={{
                    marginTop: 8,
                    padding: 12,
                    background: 'var(--paper)',
                    border: '1px dashed var(--rule-strong)',
                    borderRadius: 8,
                    fontSize: 12,
                    overflow: 'auto',
                    color: 'var(--danger)',
                  }}
                >
                  {this.state.error.message}
                </pre>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
