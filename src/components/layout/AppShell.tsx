import { Outlet, useLocation } from 'react-router-dom'
import { TopBar } from './TopBar'
import { Sidebar } from './Sidebar'
import { BottomNav } from './BottomNav'
import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useSpatialNavigation } from '@/hooks/useSpatialNavigation'

export function AppShell() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024)
  const location = useLocation()
  useSpatialNavigation()

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 1024)
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [location.pathname])

  return (
    <div className="app-shell">
      <TopBar />
      <div className="app-body">
        {!isMobile && <Sidebar />}
        <main className="app-main">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      {isMobile && <BottomNav />}
    </div>
  )
}
