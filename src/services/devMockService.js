// 로컬 개발 전용 가짜 예약 저장소
// Firestore 설정(.env)이 없는 로컬 `npm run dev` 에서만 쓰인다 (firebaseService 에서 import.meta.env.DEV 일 때만 호출).
// 메모리에만 저장 → 새로고침하면 초기 데이터로 돌아간다. 배포 빌드에는 포함되지 않는다.

const NAMES = ['김민지', '이준호', '박서연', '최우진', '정하은', '한도윤', '윤지아', '강태현']
const PURPOSES = ['보컬 연습', '기타 합주', '밴드 합주 리허설', '드럼 연습', '피아노', '보컬 레슨', '공연 준비', '작곡 작업']
const SLOTS = [
  ['09:00', '10:00'], ['10:00', '12:00'], ['11:00', '13:00'], ['13:00', '15:00'],
  ['14:00', '16:00'], ['15:00', '17:00'], ['18:00', '20:00'], ['19:00', '21:30'], ['20:00', '22:00']
]

const toYMD = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

let store = null
let seq = 0
const listeners = new Set()

// 오늘 기준 -10일 ~ +45일 사이에 날마다 0~4건 (매번 같은 패턴)
const seed = () => {
  const list = []
  const today = new Date()
  for (let offset = -10; offset <= 45; offset++) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset)
    const count = [2, 0, 1, 3, 0, 1, 0, 2, 4, 0, 1, 0][(offset + 120) % 12]
    const used = new Set()
    for (let i = 0; i < count; i++) {
      // 같은 날 시간이 겹치지 않게 서로 떨어진 슬롯을 고름
      let s = (offset * 3 + i * 3 + 120) % SLOTS.length
      let tries = 0
      while ((used.has(s) || used.has(s - 1) || used.has(s + 1)) && tries < SLOTS.length) {
        s = (s + 1) % SLOTS.length
        tries++
      }
      if (tries >= SLOTS.length) break // 남은 자리 없음
      used.add(s)
      const n = (offset + i * 5 + 120) % NAMES.length
      list.push({
        id: `mock-${++seq}`,
        date: toYMD(d),
        startTime: SLOTS[s][0],
        endTime: SLOTS[s][1],
        name: NAMES[n],
        purpose: PURPOSES[(n + i) % PURPOSES.length]
      })
    }
  }
  return list
}

const all = () => {
  if (!store) store = seed()
  return store
}

const sorted = (list) =>
  [...list].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))

const inRange = (startDate, endDate) => all().filter(b => b.date >= startDate && b.date <= endDate)

// 실제 네트워크처럼 약간 지연
const delay = (ms = 250) => new Promise(r => setTimeout(r, ms))

const notify = () => listeners.forEach(fn => fn())

export const DevMockService = {
  async getBookings(startDate, endDate) {
    await delay()
    return { success: true, data: sorted(inRange(startDate, endDate)) }
  },

  async createBooking(bookingData) {
    await delay()
    const booking = { id: `mock-${++seq}`, ...bookingData, createdAt: new Date().toISOString() }
    all().push(booking)
    notify()
    return { success: true, id: booking.id, data: booking }
  },

  async updateBooking(id, bookingData) {
    await delay()
    const target = all().find(b => b.id === id)
    if (!target) return { success: false, error: '예약을 찾을 수 없습니다' }
    Object.assign(target, bookingData, { updatedAt: new Date().toISOString() })
    notify()
    return { success: true, data: { id, ...bookingData } }
  },

  async deleteBooking(id) {
    await delay()
    store = all().filter(b => b.id !== id)
    notify()
    return { success: true, id }
  },

  subscribeToBookings(startDate, endDate, callback) {
    const emit = () => callback(sorted(inRange(startDate, endDate)))
    // 첫 응답도 비동기로 (로딩 표시 확인용)
    const timer = setTimeout(emit, 400)
    listeners.add(emit)
    return () => {
      clearTimeout(timer)
      listeners.delete(emit)
    }
  }
}
