<template>
  <div class="bg-white p-3 sm:p-4 rounded-xl shadow-sm border border-gray-200 relative">
    <div v-if="loading" class="absolute inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center z-20 rounded-xl">
      <div class="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"></div>
    </div>

    <div class="flex justify-between items-center mb-2">
      <h2 class="text-lg font-bold text-gray-900 pl-1">예약 현황</h2>
      <div class="flex items-center bg-gray-50 rounded-lg">
        <button
          @click="changeMonth(-1)"
          aria-label="이전 달"
          class="w-11 h-11 flex items-center justify-center text-gray-600 hover:bg-white hover:shadow-sm rounded-lg transition-all duration-200"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
          </svg>
        </button>
        <span class="px-1 font-bold text-gray-900 text-base min-w-20 text-center tabular-nums">
          {{ currentYear }}.{{ String(currentMonth).padStart(2, '0') }}
        </span>
        <button
          @click="changeMonth(1)"
          aria-label="다음 달"
          class="w-11 h-11 flex items-center justify-center text-gray-600 hover:bg-white hover:shadow-sm rounded-lg transition-all duration-200"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
    </div>

    <!-- 요일 -->
    <div class="grid grid-cols-7 gap-1">
      <div v-for="(day, i) in ['일', '월', '화', '수', '목', '금', '토']"
           :key="day"
           class="text-center text-sm font-semibold py-2"
           :class="i === 0 ? 'text-red-500' : i === 6 ? 'text-blue-500' : 'text-gray-500'">
        {{ day }}
      </div>
    </div>

    <!-- 달력 본체: 칸 높이 고정(52px). 남는 화면은 아래 '선택한 날 예약 목록'이 채움 -->
    <div class="grid grid-cols-7 gap-1 auto-rows-[3.25rem]">
      <button
        v-for="date in calendarDates"
        :key="date.dateString"
        type="button"
        class="flex flex-col items-center pt-1.5 pb-1 rounded-lg border transition-colors"
        :class="cellClass(date)"
        @click="selectDate(date)"
      >
        <span
          class="text-[15px] leading-6 tabular-nums"
          :class="dayNumberClass(date)"
        >
          {{ date.day }}
        </span>

        <!-- 예약 건수: 1건 파랑 / 2~3건 노랑 / 4건 이상 빨강 -->
        <span
          v-if="countFor(date.dateString) > 0"
          class="mt-0.5 px-1.5 rounded-full text-[11px] font-bold leading-[18px] whitespace-nowrap"
          :class="countClass(date)"
        >
          {{ countFor(date.dateString) }}건
        </span>
      </button>
    </div>

  </div>
</template>

<script>
import { computed } from 'vue'

export default {
  name: 'BookingCalendar',
  props: {
    bookings: {
      type: Array,
      required: true
    },
    currentDate: {
      type: Date,
      required: true
    },
    selectedDate: {
      type: String,
      default: null
    },
    loading: { type: Boolean, default: false }
  },
  emits: ['selectDate', 'changeMonth'],
  setup(props, { emit }) {
    const currentYear = computed(() => props.currentDate.getFullYear())
    const currentMonth = computed(() => props.currentDate.getMonth() + 1)

    const calendarDates = computed(() => {
      const year = props.currentDate.getFullYear()
      const month = props.currentDate.getMonth()

      const firstDay = new Date(year, month, 1)
      const lastDay = new Date(year, month + 1, 0)

      const startDate = new Date(firstDay)
      startDate.setDate(startDate.getDate() - firstDay.getDay())

      const endDate = new Date(lastDay)
      endDate.setDate(endDate.getDate() + (6 - lastDay.getDay()))

      const todayString = new Date().toDateString()
      const dates = []
      const current = new Date(startDate)

      while (current <= endDate) {
        // 로컬 날짜 기준 YYYY-MM-DD (toISOString 은 UTC 라 하루 밀릴 수 있음)
        const y = current.getFullYear()
        const m = current.getMonth()
        const d = current.getDate()

        dates.push({
          date: new Date(current),
          day: d,
          dateString: `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
          // 표시 중인 달(month)과 비교. 예전엔 루프 안 변수와 이름이 겹쳐 항상 true 였음
          isCurrentMonth: m === month,
          isToday: current.toDateString() === todayString
        })
        current.setDate(current.getDate() + 1)
      }

      return dates
    })

    // 날짜별 예약 수 (칸마다 filter 를 여러 번 돌지 않도록 한 번에 집계)
    const countsByDate = computed(() => {
      const map = {}
      for (const b of props.bookings) {
        map[b.date] = (map[b.date] || 0) + 1
      }
      return map
    })
    const countFor = (dateString) => countsByDate.value[dateString] || 0

    const isSelected = (date) => date.dateString === props.selectedDate

    const cellClass = (date) => {
      if (isSelected(date)) return 'bg-blue-600 border-blue-600'
      if (date.isToday) return 'bg-blue-50 border-blue-200 hover:bg-blue-100'
      if (!date.isCurrentMonth) return 'bg-gray-50 border-transparent hover:bg-gray-100'
      return 'bg-white border-gray-200 hover:bg-gray-50 active:bg-gray-100'
    }

    const dayNumberClass = (date) => {
      if (isSelected(date)) return 'font-bold text-white'
      if (date.isToday) return 'font-bold text-blue-700'
      const dow = date.date.getDay()
      if (!date.isCurrentMonth) {
        return dow === 0 ? 'text-red-300' : dow === 6 ? 'text-blue-300' : 'text-gray-400'
      }
      return dow === 0 ? 'font-medium text-red-500' : dow === 6 ? 'font-medium text-blue-600' : 'font-medium text-gray-800'
    }

    const countClass = (date) => {
      if (isSelected(date)) return 'bg-white/25 text-white'
      const count = countFor(date.dateString)
      const color = count >= 4
        ? 'bg-red-100 text-red-700'
        : count >= 2
          ? 'bg-amber-100 text-amber-800'
          : 'bg-blue-100 text-blue-700'
      return date.isCurrentMonth ? color : color + ' opacity-60'
    }

    // 앞뒤 달 날짜도 데이터는 받아와 있으므로 눌러서 볼 수 있게 둔다
    const selectDate = (date) => {
      emit('selectDate', date.dateString)
    }

    const changeMonth = (direction) => {
      emit('changeMonth', direction)
    }

    return {
      currentYear,
      currentMonth,
      calendarDates,
      countFor,
      cellClass,
      dayNumberClass,
      countClass,
      selectDate,
      changeMonth
    }
  }
}
</script>