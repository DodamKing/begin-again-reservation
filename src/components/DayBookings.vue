<template>
  <!-- 달력에서 선택한 날짜의 예약 목록 (예전 '날짜별 예약 모달'을 대체) -->
  <section class="bg-white rounded-xl border border-gray-200 shadow-sm p-4 flex flex-col">
    <div class="flex items-baseline justify-between mb-3 px-1">
      <h3 class="text-base font-bold text-gray-900">{{ formattedDate }}</h3>
      <span class="text-sm text-gray-500">
        {{ bookings.length > 0 ? `예약 ${bookings.length}건` : '' }}
      </span>
    </div>

    <ul v-if="bookings.length > 0" class="divide-y divide-gray-100 -mx-1">
      <li v-for="booking in bookings" :key="booking.id">
        <button
          type="button"
          class="w-full flex items-center gap-3 px-1 py-3 text-left rounded-lg hover:bg-gray-50 active:bg-gray-100"
          @click="$emit('select', booking)"
        >
          <span class="w-[6.5rem] shrink-0 text-[15px] font-bold text-blue-700 tabular-nums">
            {{ booking.startTime }}~{{ booking.endTime }}
          </span>
          <span class="flex-1 min-w-0">
            <span class="block text-[15px] font-semibold text-gray-900 truncate">{{ booking.name }}</span>
            <span class="block text-sm text-gray-500 truncate">{{ booking.purpose }}</span>
          </span>
          <svg class="w-4 h-4 text-gray-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </li>
    </ul>

    <p v-else class="py-6 text-center text-[15px] text-gray-500">
      {{ isPast ? '이 날은 예약이 없었어요' : '아직 예약이 없어요' }}
    </p>

    <!-- 지난 날짜에는 예약 버튼을 숨김 (날짜 선택기가 오늘 이후만 허용) -->
    <button
      v-if="!isPast"
      type="button"
      class="mt-3 h-12 w-full flex items-center justify-center gap-1.5 bg-blue-600 text-white text-base font-semibold rounded-lg hover:bg-blue-700 active:bg-blue-800 transition-colors"
      @click="$emit('create', date)"
    >
      <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 6v12m6-6H6" />
      </svg>
      {{ shortDate }} 예약하기
    </button>
  </section>
</template>

<script>
import { computed } from 'vue'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

const todayString = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default {
  name: 'DayBookings',
  props: {
    // 'YYYY-MM-DD'
    date: { type: String, required: true },
    // 해당 날짜 예약 (시작 시간순 정렬된 상태로 받음)
    bookings: { type: Array, default: () => [] }
  },
  emits: ['select', 'create'],
  setup(props) {
    const parts = computed(() => props.date.split('-').map(Number))

    const formattedDate = computed(() => {
      const [y, m, d] = parts.value
      const isToday = props.date === todayString()
      const day = WEEKDAYS[new Date(y, m - 1, d).getDay()]
      return `${m}월 ${d}일 (${day})${isToday ? ' · 오늘' : ''}`
    })

    const shortDate = computed(() => {
      const [, m, d] = parts.value
      return `${m}월 ${d}일`
    })

    // 문자열 비교로 충분 (YYYY-MM-DD)
    const isPast = computed(() => props.date < todayString())

    return { formattedDate, shortDate, isPast }
  }
}
</script>
