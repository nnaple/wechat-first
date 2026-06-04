import {
  HistoryItem,
  getState,
  saveState,
  getHistory,
  setReusePrompt,
  todayStr,
  calcCheckinBonus,
} from '../../utils/store'

Page({
  data: {
    isLoggedIn: false,
    nickname: '',
    avatarChar: '创',
    points: 100,
    streak: 0,
    checkedInToday: false,
    checkinBonus: 10,
    history: [] as HistoryItem[],
    previewVisible: false,
    previewItem: {} as HistoryItem,
  },

  onShow() {
    this.refreshPage()
  },

  refreshPage() {
    const state = getState()
    const history = getHistory()
    const today = todayStr()
    const checkedInToday = state.lastCheckin === today
    const yesterday = this.yesterdayStr()
    const nextStreak = state.lastCheckin === yesterday ? (state.streak || 0) + 1 : 1

    this.setData({
      isLoggedIn: state.isLoggedIn,
      nickname: state.nickname,
      avatarChar: (state.nickname || '创').charAt(0),
      points: state.points,
      streak: state.streak,
      checkedInToday,
      checkinBonus: calcCheckinBonus(checkedInToday ? state.streak : nextStreak),
      history,
    })
  },

  yesterdayStr(): string {
    const d = new Date(Date.now() - 86400000)
    const y = d.getFullYear()
    const m = `${d.getMonth() + 1}`.padStart(2, '0')
    const day = `${d.getDate()}`.padStart(2, '0')
    return `${y}-${m}-${day}`
  },

  onLogin() {
    const state = getState()
    state.isLoggedIn = true
    state.nickname = state.nickname || '创意达人'
    state.points = state.points || 100
    saveState(state)
    wx.showToast({ title: '登录成功', icon: 'success' })
    this.refreshPage()
  },

  onLogout() {
    const state = getState()
    state.isLoggedIn = false
    saveState(state)
    wx.showToast({ title: '已退出登录', icon: 'none' })
    this.refreshPage()
  },

  onCheckin() {
    const state = getState()
    const today = todayStr()

    if (state.lastCheckin === today) {
      wx.showToast({ title: '今日已签到', icon: 'none' })
      return
    }

    const yesterday = this.yesterdayStr()
    if (state.lastCheckin === yesterday) {
      state.streak = (state.streak || 0) + 1
    } else {
      state.streak = 1
    }

    const bonus = calcCheckinBonus(state.streak)
    state.points += bonus
    state.lastCheckin = today
    saveState(state)

    wx.showToast({
      title: `签到成功 +${bonus} 积分`,
      icon: 'success',
    })
    this.refreshPage()
  },

  onPreview(e: WechatMiniprogram.TouchEvent) {
    const index = e.currentTarget.dataset.index as number
    const item = this.data.history[index]
    if (!item) return
    this.setData({ previewVisible: true, previewItem: item })
  },

  onClosePreview() {
    this.setData({ previewVisible: false })
  },

  onReuse(e: WechatMiniprogram.TouchEvent) {
    const index = e.currentTarget.dataset.index as number
    const item = this.data.history[index]
    if (!item) return
    setReusePrompt(item.prompt)
    wx.showToast({ title: '已复制到创作页', icon: 'success' })
    setTimeout(() => wx.switchTab({ url: '/pages/create/create' }), 600)
  },
})
