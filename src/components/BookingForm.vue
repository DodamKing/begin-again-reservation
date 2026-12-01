<template>
  <!-- 예약 폼 모달 -->
  <div v-if="show"
       class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
       @click.self="$emit('close')">
    <div class="bg-white rounded-xl p-5 sm:p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-bold text-gray-900">{{ editingId ? '예약 수정' : '새 예약 등록' }}</h3>
        <button @click="$emit('close')" aria-label="닫기" class="-mr-2 w-11 h-11 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 text-xl">
          ✕
        </button>
      </div>

      <form @submit.prevent="$emit('submitBooking')" class="space-y-5">
        <!-- 날짜 선택 -->
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-1.5">날짜</label>
          <input
            ref="dateInput"
            :value="booking.date"
            @input="$emit('update:booking', { ...booking, date: $event.target.value })"
            type="text"
            placeholder="날짜를 선택하세요"
            class="w-full h-12 px-3 text-base text-gray-900 bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            readonly
            required
          >
        </div>

        <!-- 시간 입력 (모달식 버튼 그리드) -->
        <div>
          <div class="grid grid-cols-2 gap-3">
            <!-- 시작 시간 -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1.5">시작 시간</label>
              <button
                type="button"
                @click="openStartTimeModal"
                class="w-full h-12 px-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-left flex justify-between items-center"
              >
                <span class="truncate tabular-nums" :class="booking.startTime ? 'text-gray-900' : 'text-gray-400'">{{ booking.startTime || '선택' }}</span>
                <svg class="w-5 h-5 text-gray-400 shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" stroke-width="2"></circle>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 7v5l3 2"></path>
                </svg>
              </button>
            </div>

            <!-- 종료 시간 -->
            <div>
              <label class="block text-sm font-semibold text-gray-700 mb-1.5">종료 시간</label>
              <button
                type="button"
                @click="openEndTimeModal"
                class="w-full h-12 px-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-left flex justify-between items-center"
              >
                <span class="truncate tabular-nums" :class="booking.endTime ? 'text-gray-900' : 'text-gray-400'">{{ booking.endTime || '선택' }}</span>
                <svg class="w-5 h-5 text-gray-400 shrink-0 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" stroke-width="2"></circle>
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 7v5l3 2"></path>
                </svg>
              </button>
            </div>
          </div>

          <!-- 시간 겹침 경고 -->
          <div v-if="timeConflictWarning" class="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <div class="flex items-start">
              <div class="text-red-400 mr-2">⚠️</div>
              <div class="text-red-700 text-sm">{{ timeConflictWarning }}</div>
            </div>
          </div>
        </div>

        <!-- 예약자 이름 -->
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-1.5">예약자 이름</label>
          <input
            :value="booking.name"
            @input="$emit('update:booking', { ...booking, name: $event.target.value })"
            type="text"
            placeholder="이름을 입력하세요"
            class="w-full h-12 px-3 text-base text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
        </div>

        <!-- 사용 목적 -->
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-1.5">사용 목적</label>
          <input
            :value="booking.purpose"
            @input="$emit('update:booking', { ...booking, purpose: $event.target.value })"
            type="text"
            placeholder="예: 보컬 연습, 합주"
            class="w-full h-12 px-3 text-base text-gray-900 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          >
        </div>

        <!-- 제출 버튼 -->
        <div class="flex gap-3 pt-1">
          <button
            type="button"
            @click="$emit('close')"
            class="flex-1 h-12 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200"
          >
            취소
          </button>
          <button
            type="submit"
            :disabled="loading"
            class="flex-[2] h-12 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            <span v-if="loading" class="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full loading mr-2"></span>
            {{ editingId ? '수정하기' : '예약하기' }}
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- 시간 선택 모달 -->
  <div v-if="showTimeModal"
       class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4"
       @click.self="closeTimeModal">
    <div class="bg-white rounded-xl w-full max-w-sm max-h-[75vh] flex flex-col overflow-hidden">
      <div class="flex justify-between items-center px-5 pt-4 pb-3 border-b border-gray-100">
        <div>
          <h4 class="text-lg font-bold text-gray-900">{{ timeModalType === 'start' ? '시작' : '종료' }} 시간 선택</h4>
          <p v-if="booking.date" class="text-sm text-gray-500">
            {{ formattedDate }}<template v-if="timeModalType === 'end' && booking.startTime"> · {{ booking.startTime }} 시작</template>
          </p>
        </div>
        <button @click="closeTimeModal" aria-label="닫기" class="-mr-2 w-11 h-11 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 text-xl">
          ✕
        </button>
      </div>

      <div ref="timeGrid" class="relative grid grid-cols-4 gap-2 p-4 overflow-y-auto">
        <button
          v-for="time in currentTimeOptions"
          :key="time"
          type="button"
          :data-time="time"
          :disabled="isTimeDisabled(time)"
          @click="selectTime(time)"
          :class="[
            'h-11 text-base rounded-lg border tabular-nums transition-colors',
            getCurrentSelectedTime() === time
              ? 'bg-blue-600 text-white border-blue-600 font-semibold'
              : isTimeDisabled(time)
                ? 'bg-gray-100 text-gray-300 border-gray-100 line-through cursor-not-allowed'
                : 'bg-white text-gray-800 border-gray-300 hover:bg-gray-50 active:bg-gray-100'
          ]"
        >
          {{ time }}
        </button>
      </div>

      <p v-if="hasDisabledTimes" class="px-5 py-3 text-xs text-gray-500 border-t border-gray-100">
        회색으로 표시된 시간은 이미 예약되어 있어요
      </p>
    </div>
  </div>
</template>

<script>
import { onMounted, onUnmounted, nextTick, ref, watch, computed } from 'vue'
import flatpickr from 'flatpickr'
import { Korean } from 'flatpickr/dist/l10n/ko.js'

// 'HH:MM' → 분 (24:00 = 1440)
const toMinutes = (time) => {
  if (time === '24:00') return 24 * 60
  const [h, m] = time.split(':').map(Number)
  return h * 60 + m
}

export default {
  name: 'BookingForm',
  props: {
    show: {
      type: Boolean,
      default: false
    },
    booking: {
      type: Object,
      required: true
    },
    // 현재 달력에 로드된 예약들 (시간 선택 시 이미 찬 시간 비활성화용)
    bookings: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    editingId: {
      type: String,
      default: null
    },
    timeConflictWarning: {
      type: String,
      default: ''
    }
  },
  emits: ['update:booking', 'submitBooking', 'close'],
  setup(props, { emit }) {
    const dateInput = ref(null)
    const timeGrid = ref(null)
    let flatpickrInstance = null

    // 시간 모달 상태 관리
    const showTimeModal = ref(false)
    const timeModalType = ref('start') // 'start' or 'end'

    // 시간 옵션 생성 (시작/종료에 따라 다름)
    const getTimeOptions = (type) => {
      const options = []
      for (let hour = 0; hour < 24; hour++) {
        for (let minute = 0; minute < 60; minute += 30) {
          const timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`

          // 시작 시간: 00:00 포함, 24:00 제외
          // 종료 시간: 00:00 제외, 24:00 포함
          if (type === 'end' && timeStr === '00:00') continue
          options.push(timeStr)
        }
      }

      // 종료 시간에만 24:00 추가
      if (type === 'end') {
        options.push('24:00')
      }

      return options
    }

    // 현재 모달 타입에 따른 시간 옵션
    // 종료 시간은 시작 시간 이후만 보여준다
    const currentTimeOptions = computed(() => {
      const options = getTimeOptions(timeModalType.value)
      if (timeModalType.value === 'end' && props.booking.startTime) {
        const start = toMinutes(props.booking.startTime)
        return options.filter(t => toMinutes(t) > start)
      }
      return options
    })

    // 선택한 날짜의 다른 예약들 (수정 중인 자기 자신은 제외)
    const dayBookings = computed(() => {
      if (!props.booking.date) return []
      return props.bookings.filter(b =>
        b.date === props.booking.date &&
        b.id !== props.editingId &&
        b.startTime && b.endTime
      )
    })

    const overlapsExisting = (startMin, endMin) =>
      dayBookings.value.some(b => startMin < toMinutes(b.endTime) && endMin > toMinutes(b.startTime))

    // 이미 예약된 시간이면 비활성화
    const isTimeDisabled = (time) => {
      const t = toMinutes(time)
      if (timeModalType.value === 'start') {
        return overlapsExisting(t, t + 30)
      }
      if (props.booking.startTime) {
        const start = toMinutes(props.booking.startTime)
        // 시작 시간 자체가 이미 겹치면 전부 막히므로 비활성화하지 않음 (겹침 경고로 안내)
        if (overlapsExisting(start, start + 30)) return false
        return overlapsExisting(start, t)
      }
      return overlapsExisting(t - 30, t)
    }

    const hasDisabledTimes = computed(() => currentTimeOptions.value.some(isTimeDisabled))

    // '12월 3일 (목)'
    const formattedDate = computed(() => {
      if (!props.booking.date) return ''
      const [y, m, d] = props.booking.date.split('-').map(Number)
      const day = ['일', '월', '화', '수', '목', '금', '토'][new Date(y, m - 1, d).getDay()]
      return `${m}월 ${d}일 (${day})`
    })

    // 모달을 열면 선택된 시간(없으면 오전 10시 근처)이 보이도록 스크롤
    const scrollToRelevantTime = async () => {
      await nextTick()
      const grid = timeGrid.value
      if (!grid) return
      const selected = getCurrentSelectedTime()
      const target =
        (selected && grid.querySelector(`[data-time="${selected}"]`)) ||
        (timeModalType.value === 'start' && grid.querySelector('[data-time="10:00"]'))
      if (target) {
        grid.scrollTop = target.offsetTop - grid.clientHeight / 2 + target.offsetHeight / 2
      }
    }

    // 시간 모달 열기 함수들
    const openTimeModal = (type) => {
      timeModalType.value = type
      showTimeModal.value = true
      // 히스토리에 시간 모달 상태 추가
      window.history.pushState({ modal: 'timeModal' }, '', window.location.href)
      scrollToRelevantTime()
    }
    const openStartTimeModal = () => openTimeModal('start')
    const openEndTimeModal = () => openTimeModal('end')

    // 시간 모달 닫기
    const closeTimeModal = () => {
      showTimeModal.value = false
      // 시간 모달의 히스토리만 정리 (history.back() 사용하지 않음)
      if (window.history.state?.modal === 'timeModal') {
        window.history.replaceState(null, '', window.location.href)
      }
    }

    // 현재 선택된 시간 가져오기
    const getCurrentSelectedTime = () => {
      return timeModalType.value === 'start' ? props.booking.startTime : props.booking.endTime
    }

    // 시간 선택 함수
    const selectTime = (time) => {
      if (isTimeDisabled(time)) return
      if (timeModalType.value === 'start') {
        emit('update:booking', { ...props.booking, startTime: time })
      } else {
        emit('update:booking', { ...props.booking, endTime: time })
      }
      closeTimeModal()
    }

    // 뒤로가기 이벤트 처리 (시간 모달 전용)
    const handleTimeModalPopState = (event) => {
      if (showTimeModal.value) {
        // 시간 모달이 열려있는데 timeModal 상태가 아니면 닫기
        if (!event.state || event.state.modal !== 'timeModal') {
          showTimeModal.value = false
          // 이벤트 전파 완전 차단
          event.stopImmediatePropagation()
          event.preventDefault()
          return false
        }
      }
    }

    const initDatePicker = () => {
      if (dateInput.value && !flatpickrInstance) {
        flatpickrInstance = flatpickr(dateInput.value, {
          locale: Korean,
          dateFormat: 'Y-m-d',
          // 화면에는 '12월 3일 (목)' 형태로 표시 (값은 Y-m-d 그대로)
          altInput: true,
          altFormat: 'F j일 (D)',
          minDate: 'today',
          theme: 'airbnb',
          onChange: (selectedDates, dateStr) => {
            emit('update:booking', { ...props.booking, date: dateStr })
          }
        })
      }
    }

    const destroyDatePicker = () => {
      if (flatpickrInstance) {
        flatpickrInstance.destroy()
        flatpickrInstance = null
      }
    }

    // ESC 키로 모달 닫기
    const handleEsc = (e) => {
      if (e.key === 'Escape' && props.show) {
        emit('close')
      }
    }

    // show prop 변경 감지
    watch(() => props.show, async (newShow) => {
      if (newShow) {
        await nextTick()
        await nextTick() // 한 번 더 기다려서 DOM이 완전히 렌더링되도록
        initDatePicker()
      } else {
        destroyDatePicker()
        // 예약 폼이 닫힐 때 시간 모달도 같이 닫기
        if (showTimeModal.value) {
          showTimeModal.value = false
        }
      }
    })

    // booking.date 변경 시 flatpickr 업데이트
    watch(() => props.booking.date, (newDate) => {
      if (flatpickrInstance && newDate) {
        flatpickrInstance.setDate(newDate, false)
      }
    })

    onMounted(async () => {
      document.addEventListener('keydown', handleEsc)
      // 캡처링 모드로 먼저 실행되도록 우선순위 확보
      window.addEventListener('popstate', handleTimeModalPopState, true)
      if (props.show) {
        await nextTick()
        initDatePicker()
      }
    })

    onUnmounted(() => {
      document.removeEventListener('keydown', handleEsc)
      window.removeEventListener('popstate', handleTimeModalPopState, true)
      destroyDatePicker()
    })

    return {
      dateInput,
      timeGrid,
      currentTimeOptions,
      showTimeModal,
      timeModalType,
      formattedDate,
      hasDisabledTimes,
      isTimeDisabled,
      openStartTimeModal,
      openEndTimeModal,
      closeTimeModal,
      getCurrentSelectedTime,
      selectTime
    }
  }
}
</script>

<style scoped>
.loading {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
