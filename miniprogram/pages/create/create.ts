import {
  getState,
  saveState,
  getHistory,
  addToHistory,
  addToExhibition,
  clearHistory,
  consumeReusePrompt,
  formatTime,
} from '../../utils/store'
import { HOT_TAGS, GRADIENT_POOL, EMOJI_POOL, STAGE_TEXTS } from '../../utils/mock-data'

let stageTimer: ReturnType<typeof setInterval> | null = null
let progressTimer: ReturnType<typeof setInterval> | null = null

Page({
  data: {
    prompt: '',
    canGenerate: false,
    generating: false,
    loadingStageText: STAGE_TEXTS[0],
    loadingProgress: 0,
    showResult: false,
    resultPrompt: '',
    resultGradient: '',
    resultEmoji: '',
    canSave: true,
    confirmVisible: false,
    hotTags: HOT_TAGS,
    historyPrompts: [] as { display: string; full: string }[],
  },

  onShow() {
    this.loadHistoryPrompts()
    const reused = consumeReusePrompt()
    if (reused) {
      this.setData({ prompt: reused, canGenerate: true })
      wx.showToast({ title: '已加载历史提示词', icon: 'none' })
    }
    this.updateSaveState()
  },

  loadHistoryPrompts() {
    const history = getHistory()
    const seen = new Set<string>()
    const prompts: { display: string; full: string }[] = []
    for (const item of history) {
      if (!seen.has(item.prompt) && prompts.length < 6) {
        seen.add(item.prompt)
        prompts.push({
          full: item.prompt,
          display: item.prompt.length > 16 ? `${item.prompt.slice(0, 16)}...` : item.prompt,
        })
      }
    }
    this.setData({ historyPrompts: prompts })
  },

  updateSaveState() {
    const state = getState()
    this.setData({ canSave: state.points >= 30 })
  },

  onPromptInput(e: WechatMiniprogram.TextareaInput) {
    const prompt = e.detail.value.trim()
    this.setData({ prompt: e.detail.value, canGenerate: prompt.length > 0 })
  },

  onUseTag(e: WechatMiniprogram.TouchEvent) {
    const tag = e.currentTarget.dataset.tag as string
    this.setData({ prompt: tag, canGenerate: true })
    wx.showToast({ title: '已选用提示词', icon: 'none' })
  },

  onClearHistory() {
    clearHistory()
    this.setData({ historyPrompts: [] })
    wx.showToast({ title: '历史提示词已清空', icon: 'none' })
  },

  onGenerate() {
    const state = getState()
    if (!state.isLoggedIn) {
      wx.showToast({ title: '请先登录后再创作', icon: 'none' })
      setTimeout(() => wx.switchTab({ url: '/pages/mine/mine' }), 800)
      return
    }

    const prompt = this.data.prompt.trim()
    if (!prompt) return

    const idx = Math.floor(Math.random() * GRADIENT_POOL.length)
    const resultGradient = GRADIENT_POOL[idx]
    const resultEmoji = EMOJI_POOL[idx]

    this.setData({
      generating: true,
      showResult: false,
      loadingStageText: STAGE_TEXTS[0],
      loadingProgress: 0,
      resultPrompt: prompt,
      resultGradient,
      resultEmoji,
    })

    let stageIndex = 0
    if (stageTimer) clearInterval(stageTimer)
    stageTimer = setInterval(() => {
      stageIndex += 1
      if (stageIndex < STAGE_TEXTS.length) {
        this.setData({ loadingStageText: STAGE_TEXTS[stageIndex] })
      }
    }, 550)

    let progress = 0
    if (progressTimer) clearInterval(progressTimer)
    progressTimer = setInterval(() => {
      progress = Math.min(progress + 8, 95)
      this.setData({ loadingProgress: progress })
    }, 200)

    setTimeout(() => {
      if (stageTimer) clearInterval(stageTimer)
      if (progressTimer) clearInterval(progressTimer)
      stageTimer = null
      progressTimer = null
      this.setData({
        generating: false,
        showResult: true,
        prompt: '',
        canGenerate: false,
        loadingProgress: 100,
      })
      this.updateSaveState()
    }, 2500)
  },

  onShare() {
    const state = getState()
    if (!state.isLoggedIn) {
      wx.showToast({ title: '请先登录后再分享', icon: 'none' })
      return
    }
    this.setData({ confirmVisible: true })
  },

  onCloseConfirm() {
    this.setData({ confirmVisible: false })
  },

  preventMove() {},

  onConfirmShare() {
    const state = getState()
    const now = new Date()
    addToExhibition({
      id: `${Date.now()}`,
      gradient: this.data.resultGradient,
      emoji: this.data.resultEmoji,
      prompt: this.data.resultPrompt,
      user: state.nickname,
      avatarBg: '#3b82f6',
      avatarChar: state.nickname.charAt(0) || '创',
      time: '刚刚',
      likes: 0,
    })
    addToHistory({
      prompt: this.data.resultPrompt,
      gradient: this.data.resultGradient,
      emoji: this.data.resultEmoji,
      time: formatTime(now),
    })

    this.setData({ confirmVisible: false, showResult: false })
    wx.showToast({ title: '分享成功', icon: 'success' })
    setTimeout(() => wx.switchTab({ url: '/pages/hall/hall' }), 1200)
  },

  onSave() {
    const state = getState()
    if (!state.isLoggedIn) {
      wx.showToast({ title: '请先登录后再保存', icon: 'none' })
      return
    }
    if (state.points < 30) {
      wx.showToast({ title: `积分不足，当前 ${state.points} 积分`, icon: 'none' })
      return
    }

    state.points -= 30
    saveState(state)
    addToHistory({
      prompt: this.data.resultPrompt,
      gradient: this.data.resultGradient,
      emoji: this.data.resultEmoji,
      time: formatTime(new Date()),
    })

    wx.showToast({ title: `保存成功，剩余 ${state.points} 积分`, icon: 'success' })
    this.updateSaveState()
    this.loadHistoryPrompts()
  },

  onUnload() {
    if (stageTimer) clearInterval(stageTimer)
    if (progressTimer) clearInterval(progressTimer)
    stageTimer = null
    progressTimer = null
  },
})
