export interface AppState {
  isLoggedIn: boolean
  points: number
  nickname: string
  avatarUrl: string
  lastCheckin: string | null
  streak: number
}

export interface HistoryItem {
  prompt: string
  gradient: string
  emoji: string
  time: string
}

export interface ExhibitionCard {
  id: string
  gradient: string
  emoji: string
  prompt: string
  user: string
  avatarBg: string
  avatarChar: string
  time: string
  likes: number
}

const STATE_KEY = 'ai_show_state'
const HISTORY_KEY = 'ai_show_history'
const EXHIBITION_KEY = 'ai_show_exhibition'
const REUSE_PROMPT_KEY = 'ai_show_reuse_prompt'

const defaultState: AppState = {
  isLoggedIn: false,
  points: 100,
  nickname: '创意达人',
  avatarUrl: '',
  lastCheckin: null,
  streak: 0,
}

export function getState(): AppState {
  try {
    const raw = wx.getStorageSync(STATE_KEY)
    return raw ? { ...defaultState, ...raw } : { ...defaultState }
  } catch {
    return { ...defaultState }
  }
}

export function saveState(state: AppState) {
  wx.setStorageSync(STATE_KEY, state)
}

export function getHistory(): HistoryItem[] {
  try {
    const raw = wx.getStorageSync(HISTORY_KEY)
    return raw ? raw : []
  } catch {
    return []
  }
}

export function addToHistory(item: HistoryItem) {
  const history = getHistory()
  history.unshift(item)
  if (history.length > 20) {
    history.length = 20
  }
  wx.setStorageSync(HISTORY_KEY, history)
}

export function clearHistory() {
  wx.removeStorageSync(HISTORY_KEY)
}

export function getExhibition(): ExhibitionCard[] {
  try {
    const raw = wx.getStorageSync(EXHIBITION_KEY)
    return raw ? raw : []
  } catch {
    return []
  }
}

export function addToExhibition(card: ExhibitionCard) {
  const list = getExhibition()
  list.unshift(card)
  wx.setStorageSync(EXHIBITION_KEY, list)
}

export function setReusePrompt(prompt: string) {
  wx.setStorageSync(REUSE_PROMPT_KEY, prompt)
}

export function consumeReusePrompt(): string {
  const prompt = wx.getStorageSync(REUSE_PROMPT_KEY) as string
  if (prompt) {
    wx.removeStorageSync(REUSE_PROMPT_KEY)
  }
  return prompt || ''
}

export function todayStr(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function formatTime(date: Date): string {
  const pad = (n: number) => `${n}`.padStart(2, '0')
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

export function calcCheckinBonus(streak: number): number {
  if (streak >= 7) return 20
  if (streak >= 3) return 15
  return 10
}
