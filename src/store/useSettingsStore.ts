import { create } from 'zustand'
import { db } from '@/db'
import { todayKey } from '@/utils/date'

interface SettingsState {
  soundEnabled: boolean
  musicEnabled: boolean
  volume: number
  parentPin: string
  dailyTimeLimit: number
  todayUsedTime: number
  loaded: boolean
  loadFromDB: () => Promise<void>
  setSound: (enabled: boolean) => void
  setMusic: (enabled: boolean) => void
  setVolume: (v: number) => void
  setParentPin: (pin: string) => void
  setDailyTimeLimit: (mins: number) => void
  addUsedTime: (seconds: number) => void
  saveToDB: () => Promise<void>
}

let saveTimer: ReturnType<typeof setTimeout> | null = null

function queueSave(get: () => SettingsState) {
  if (saveTimer) clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    saveTimer = null
    void get().saveToDB()
  }, 800)
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  soundEnabled: true,
  musicEnabled: true,
  volume: 80,
  parentPin: '',
  dailyTimeLimit: 0,
  todayUsedTime: 0,
  loaded: false,

  loadFromDB: async () => {
    const settings = await db.settings.get('default')
    if (settings) {
      const today = todayKey()
      set({
        soundEnabled: settings.soundEnabled,
        musicEnabled: settings.musicEnabled,
        volume: settings.volume,
        parentPin: settings.parentPin,
        dailyTimeLimit: settings.dailyTimeLimit,
        todayUsedTime: settings.lastTimeCheckDate === today ? settings.todayUsedTime : 0,
        loaded: true,
      })
    } else {
      set({ loaded: true })
    }
  },

  setSound: (enabled) => {
    set({ soundEnabled: enabled })
    queueSave(get)
  },
  setMusic: (enabled) => {
    set({ musicEnabled: enabled })
    queueSave(get)
  },
  setVolume: (volume) => {
    set({ volume })
    queueSave(get)
  },
  setParentPin: (pin) => {
    set({ parentPin: pin })
    queueSave(get)
  },
  setDailyTimeLimit: (mins) => {
    set({ dailyTimeLimit: mins })
    queueSave(get)
  },
  addUsedTime: (seconds) => {
    set((state) => ({ todayUsedTime: state.todayUsedTime + seconds }))
    // 每 10 秒一次的计时不应该每 10 秒写一次数据库
    queueSave(get)
  },

  saveToDB: async () => {
    const state = get()
    await db.settings.put({
      id: 'default',
      soundEnabled: state.soundEnabled,
      musicEnabled: state.musicEnabled,
      volume: state.volume,
      parentPin: state.parentPin,
      dailyTimeLimit: state.dailyTimeLimit,
      todayUsedTime: state.todayUsedTime,
      lastTimeCheckDate: todayKey(),
    })
  },
}))
