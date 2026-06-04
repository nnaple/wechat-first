import { ExhibitionCard } from '../../utils/store'
import { getExhibition } from '../../utils/store'
import { INITIAL_CARDS, MORE_CARD_TEMPLATES } from '../../utils/mock-data'

const LOAD_BATCH = 4
const MAX_LOAD_COUNT = 3

Page({
  data: {
    sortType: 'latest' as 'latest' | 'hot',
    cards: [] as ExhibitionCard[],
    allCards: [] as ExhibitionCard[],
    loadingMore: false,
    allLoaded: false,
    loadCount: 0,
    scrollTop: 0,
    showBackTop: false,
    previewVisible: false,
    previewCard: {} as ExhibitionCard,
  },

  onShow() {
    this.refreshCards()
  },

  refreshCards() {
    const shared = getExhibition()
    const allCards = [...shared, ...INITIAL_CARDS]
    const cards = this.sortCards(allCards, this.data.sortType)
    this.setData({ allCards, cards })
  },

  sortCards(list: ExhibitionCard[], type: 'latest' | 'hot') {
    const copied = [...list]
    if (type === 'hot') {
      copied.sort((a, b) => b.likes - a.likes)
    }
    return copied
  },

  onSortLatest() {
    if (this.data.sortType === 'latest') return
    this.setData({
      sortType: 'latest',
      cards: this.sortCards(this.data.allCards, 'latest'),
      loadCount: 0,
      allLoaded: false,
    })
    wx.showToast({ title: '按最新排序', icon: 'none' })
  },

  onSortHot() {
    if (this.data.sortType === 'hot') return
    this.setData({
      sortType: 'hot',
      cards: this.sortCards(this.data.allCards, 'hot'),
      loadCount: 0,
      allLoaded: false,
    })
    wx.showToast({ title: '按最热排序', icon: 'none' })
  },

  onScroll(e: WechatMiniprogram.ScrollViewScroll) {
    this.setData({ showBackTop: e.detail.scrollTop > 500 })
  },

  onBackToTop() {
    this.setData({ scrollTop: 0, showBackTop: false })
  },

  onLoadMore() {
    const { loadingMore, allLoaded, loadCount, cards } = this.data
    if (loadingMore || allLoaded) return

    this.setData({ loadingMore: true })

    setTimeout(() => {
      const batch: ExhibitionCard[] = []
      for (let i = 0; i < LOAD_BATCH; i++) {
        const idx = (loadCount * LOAD_BATCH + i) % MORE_CARD_TEMPLATES.length
        const tpl = MORE_CARD_TEMPLATES[idx]
        batch.push({
          ...tpl,
          id: `${Date.now()}-${i}`,
        })
      }

      const nextCount = loadCount + 1
      this.setData({
        cards: cards.concat(batch),
        loadingMore: false,
        loadCount: nextCount,
        allLoaded: nextCount >= MAX_LOAD_COUNT,
      })
    }, 800)
  },

  onPreview(e: WechatMiniprogram.TouchEvent) {
    const index = e.currentTarget.dataset.index as number
    const card = this.data.cards[index]
    if (!card) return
    this.setData({ previewVisible: true, previewCard: card })
  },

  onClosePreview() {
    this.setData({ previewVisible: false })
  },
})
