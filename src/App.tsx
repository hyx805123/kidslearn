import { Suspense, lazy, useEffect, useState, useCallback, useRef } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Howler } from 'howler'
import { Capacitor } from '@capacitor/core'
import { App as CapacitorApp } from '@capacitor/app'
import { AppShell } from '@/components/layout/AppShell'
import { TimeGuard } from '@/components/layout/TimeGuard'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { useUserStore } from '@/store/useUserStore'
import { useSettingsStore } from '@/store/useSettingsStore'
import { initDefaultData } from '@/db'
import { audioManager, cdnTTS, comboFeedback, pinyinAudio } from '@/utils/audio'
import { checkBadges } from '@/utils/badge-checker'

// Lazy loaded pages
const HomePage = lazy(() => import('@/pages/HomePage').then(m => ({ default: m.HomePage })))
const ProfilePage = lazy(() => import('@/pages/ProfilePage').then(m => ({ default: m.ProfilePage })))
const DailyChallengePage = lazy(() => import('@/pages/DailyChallengePage').then(m => ({ default: m.DailyChallengePage })))
const ParentPage = lazy(() => import('@/pages/ParentPage').then(m => ({ default: m.ParentPage })))
const WrongBookPage = lazy(() => import('@/pages/WrongBookPage').then(m => ({ default: m.WrongBookPage })))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage').then(m => ({ default: m.NotFoundPage })))

// Pinyin
const PinyinHome = lazy(() => import('@/pages/pinyin/PinyinHome').then(m => ({ default: m.PinyinHome })))
const InitialLearn = lazy(() => import('@/pages/pinyin/InitialLearn').then(m => ({ default: m.InitialLearn })))
const FinalLearn = lazy(() => import('@/pages/pinyin/FinalLearn').then(m => ({ default: m.FinalLearn })))
const WholeLearn = lazy(() => import('@/pages/pinyin/WholeLearn').then(m => ({ default: m.WholeLearn })))
const SpellingGame = lazy(() => import('@/pages/pinyin/SpellingGame').then(m => ({ default: m.SpellingGame })))
const PinyinQuiz = lazy(() => import('@/pages/pinyin/PinyinQuiz').then(m => ({ default: m.PinyinQuiz })))

// Math
const MathHome = lazy(() => import('@/pages/math/MathHome').then(m => ({ default: m.MathHome })))
const AddSubGame = lazy(() => import('@/pages/math/AddSubGame').then(m => ({ default: m.AddSubGame })))
const TimedChallenge = lazy(() => import('@/pages/math/TimedChallenge').then(m => ({ default: m.TimedChallenge })))

// Chinese
const ChineseHome = lazy(() => import('@/pages/chinese/ChineseHome').then(m => ({ default: m.ChineseHome })))
const StrokeOrder = lazy(() => import('@/pages/chinese/StrokeOrder').then(m => ({ default: m.StrokeOrder })))
const IdiomStory = lazy(() => import('@/pages/chinese/IdiomStory').then(m => ({ default: m.IdiomStory })))
const PoetryRead = lazy(() => import('@/pages/chinese/PoetryRead').then(m => ({ default: m.PoetryRead })))

// English
const EnglishHome = lazy(() => import('@/pages/english/EnglishHome').then(m => ({ default: m.EnglishHome })))
const AlphabetLearn = lazy(() => import('@/pages/english/AlphabetLearn').then(m => ({ default: m.AlphabetLearn })))
const WordBuilder = lazy(() => import('@/pages/english/WordBuilder').then(m => ({ default: m.WordBuilder })))
const DialogScene = lazy(() => import('@/pages/english/DialogScene').then(m => ({ default: m.DialogScene })))

function Loading() {
  return (
    <div className="loading">
      <span className="loading__dot" />
      正在翻开练习本…
    </div>
  )
}

export function App() {
  const loadUser = useUserStore(s => s.loadFromDB)
  const loadSettings = useSettingsStore(s => s.loadFromDB)
  const addUsedTime = useSettingsStore(s => s.addUsedTime)
  const soundEnabled = useSettingsStore(s => s.soundEnabled)
  const volume = useSettingsStore(s => s.volume)
  const [ready, setReady] = useState(false)
  const [audioInited, setAudioInited] = useState(false)
  const usageTimerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual'
    }
  }, [])

  // 电视遥控器返回键：优先回退页面，已经在根页面时退出应用
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return
    let removeListener: (() => void) | undefined
    void CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        window.history.back()
      } else {
        void CapacitorApp.exitApp()
      }
    }).then((listener) => {
      removeListener = () => { void listener.remove() }
    })
    return () => removeListener?.()
  }, [])

  useEffect(() => {
    const init = async () => {
      await initDefaultData()
      await loadUser()
      await loadSettings()
      setReady(true)
      setTimeout(() => {
        void checkBadges()
      }, 500)
    }
    void init()
  }, [loadUser, loadSettings])

  // 设置里的声音开关/音量真正作用到三个音频播放器上
  useEffect(() => {
    audioManager.enabled = soundEnabled
    audioManager.volume = volume / 100
    pinyinAudio.enabled = soundEnabled
    cdnTTS.enabled = soundEnabled
    if (soundEnabled) comboFeedback.preloadPhrases()
  }, [soundEnabled, volume])

  // Init audio on first user interaction (required for mobile browsers)
  useEffect(() => {
    const initAudio = () => {
      if (!audioInited) {
        audioManager.unlock()
        audioManager.init()
        comboFeedback.preloadPhrases()
        setAudioInited(true)
      }
    }
    document.addEventListener('click', initAudio, { once: true })
    document.addEventListener('touchstart', initAudio, { once: true })
    document.addEventListener('keydown', initAudio, { once: true })
    return () => {
      document.removeEventListener('click', initAudio)
      document.removeEventListener('touchstart', initAudio)
      document.removeEventListener('keydown', initAudio)
    }
  }, [audioInited])

  // 使用时长追踪 + 页面可见性管理（防止后台卡顿）
  const startUsageTimer = useCallback(() => {
    if (usageTimerRef.current) return
    usageTimerRef.current = setInterval(() => {
      addUsedTime(10)
    }, 10000)
  }, [addUsedTime])

  const stopUsageTimer = useCallback(() => {
    if (usageTimerRef.current) {
      clearInterval(usageTimerRef.current)
      usageTimerRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!ready) return

    startUsageTimer()

    const handleVisibility = () => {
      if (document.hidden) {
        stopUsageTimer()
        void useSettingsStore.getState().saveToDB()
        try { Howler.ctx?.suspend() } catch { /* ignore */ }
      } else {
        startUsageTimer()
        try { Howler.ctx?.resume() } catch { /* ignore */ }
      }
    }

    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      stopUsageTimer()
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [ready, startUsageTimer, stopUsageTimer])

  if (!ready) {
    return <Loading />
  }

  return (
    <BrowserRouter>
      <ErrorBoundary>
        <TimeGuard />
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route element={<AppShell />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/challenge" element={<DailyChallengePage />} />
              <Route path="/parent" element={<ParentPage />} />
              <Route path="/wrong-book" element={<WrongBookPage />} />

              {/* 拼音 */}
              <Route path="/pinyin" element={<PinyinHome />} />
              <Route path="/pinyin/initials" element={<InitialLearn />} />
              <Route path="/pinyin/finals" element={<FinalLearn />} />
              <Route path="/pinyin/whole" element={<WholeLearn />} />
              <Route path="/pinyin/spelling" element={<SpellingGame />} />
              <Route path="/pinyin/quiz" element={<PinyinQuiz />} />

              {/* 数学 */}
              <Route path="/math" element={<MathHome />} />
              <Route path="/math/addsub" element={<AddSubGame />} />
              <Route path="/math/timed" element={<TimedChallenge />} />

              {/* 语文 */}
              <Route path="/chinese" element={<ChineseHome />} />
              <Route path="/chinese/stroke" element={<StrokeOrder />} />
              <Route path="/chinese/idiom" element={<IdiomStory />} />
              <Route path="/chinese/poetry" element={<PoetryRead />} />

              {/* 英语 */}
              <Route path="/english" element={<EnglishHome />} />
              <Route path="/english/alphabet" element={<AlphabetLearn />} />
              <Route path="/english/words" element={<WordBuilder />} />
              <Route path="/english/dialog" element={<DialogScene />} />

              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  )
}
