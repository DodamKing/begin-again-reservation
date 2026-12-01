<template>
  <div class="bg-gray-50 min-h-screen">
    <!-- 헤더: 한 줄(56px). 높이를 바꾸면 아래 main 의 높이 계산(3.5rem)도 같이 바꿀 것 -->
    <header class="h-14 bg-white border-b border-gray-200">
      <div class="h-full max-w-md mx-auto px-4 flex items-center justify-center gap-2">
        <div class="relative w-8 h-8 shrink-0">
          <div class="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500 to-purple-500"></div>
          <div class="absolute inset-0 m-[2px] bg-white rounded-full"></div>
          <span class="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-gray-800">
            SPCC
          </span>
        </div>
        <h1 class="text-lg font-bold text-gray-900">스.피.커</h1>
        <span class="text-sm font-medium text-blue-600">연습실 예약</span>
      </div>
    </header>

    <!-- 첫 화면(헤더 제외)을 달력 + 선택한 날 예약 목록이 채움. 카톡 인앱 툴바를 고려해 svh 기준 -->
    <main class="first-screen max-w-md mx-auto px-3 py-3 flex flex-col gap-3">
      <BookingCalendar
        :bookings="currentMonthBookings"
        :current-date="currentDate"
        :selected-date="selectedDate"
        :loading="monthLoading || initialLoading"
        @selectDate="selectDate"
        @changeMonth="changeMonth"
      />
      <DayBookings
        class="flex-1"
        :date="selectedDate"
        :bookings="selectedDateBookings"
        @select="showBookingDetail"
        @create="openCreateBooking"
      />
    </main>

    <!-- 예약 폼 모달 -->
    <BookingForm
      :show="showBookingForm"
      v-model:booking="newBooking"
      :loading="formLoading"
      :editing-id="editingId"
      :bookings="formBookings"
      :time-conflict-warning="timeConflictWarning"
      @submitBooking="addBooking"
      @close="closeBookingForm"
    />

    <!-- 예약 상세/삭제 모달들 -->
    <BookingModals 
      :selected-booking="selectedBooking"
      :show-delete-modal="showDeleteModal"
      :delete-loading="deleteLoading"
      @closeBookingDetail="closeBookingDetail"
      @editBooking="openEditBooking"
      @deleteBooking="confirmDelete"
      @confirmDelete="deleteBooking"
      @cancelDelete="cancelDelete"
    />

    <!-- 토스트 알림 -->
    <ToastNotification 
      :toast="toast"
      @hideToast="hideToast"
    />

    <!-- 푸터 - 모바일에 최적화 -->
    <footer class="bg-gray-800 text-gray-300 pt-8 pb-8" style="padding-bottom: calc(2rem + env(safe-area-inset-bottom))">
      <div class="max-w-md mx-auto px-4">
        <!-- 푸터 로고 - 헤더와 통일 -->
        <div class="text-center mb-4 sm:mb-6">
          <div class="flex items-center justify-center mb-2">
            <div class="relative w-7 h-7 sm:w-8 sm:h-8 mr-2">
              <div class="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400 to-purple-400 opacity-80"></div>
              <div class="absolute inset-0 m-[2px] bg-gray-900 rounded-full"></div>
              <span class="absolute inset-0 flex items-center justify-center text-[9px] sm:text-[10px] font-bold text-white">
                SPCC
              </span>
            </div>
            <span class="text-white font-semibold text-sm sm:text-base">스.피.커</span>
          </div>
          <p class="text-xs sm:text-sm text-gray-400">연습실 예약 시스템</p>
        </div>
        
        <div class="bg-gray-700 rounded-lg p-4 sm:p-5 mb-4 sm:mb-6">
          <h4 class="text-white font-medium mb-3 sm:mb-4 flex items-center text-sm sm:text-base">
            <span class="mr-2">💡</span>
            이용 안내
          </h4>
          <div class="space-y-4 text-sm leading-relaxed">
            <!-- 소리 관련 -->
            <div class="flex items-start gap-2">
              <span class="w-5 text-yellow-400 flex-shrink-0 mt-0.5">🎚️</span>
              <div>
                <strong class="text-white">소리 관련 안내:</strong>
                <p class="text-gray-400 mt-1">
                  앰프 사용은 되도록 자제해 주시고,<br>
                  사용 시에는 볼륨을 낮춰 주시기 바랍니다.
                </p>
              </div>
            </div>
            
            <!-- 주소 -->
            <div class="flex items-start gap-2">
              <span class="w-5 text-blue-400 flex-shrink-0 mt-0.5">📍</span>
              <div>
                <strong class="text-white">주소:</strong>
                <div class="text-gray-400 mt-1">
                  <div>충청북도 청주시 서원구 내수동로 165</div>
                  <div>예술원 24시 연습실 3층 2호실</div>
                </div>
              </div>
            </div>
            
            <!-- 출입 정보 -->
            <div class="flex items-start gap-2">
              <span class="w-5 text-green-400 flex-shrink-0 mt-0.5">🔐</span>
              <div class="w-full">
                <strong class="text-white">출입 정보:</strong>
                <div class="text-gray-400 mt-1 space-y-1">
                  <div>호실 비밀번호: <span class="text-white font-mono">{{ roomPassword }}</span></div>
                  <div>와이파이: <span class="text-white font-mono">CQN2B@8124</span></div>
                  <div class="text-xs opacity-80">(정수기 옆 QR 등록가능)</div>
                </div>
              </div>
            </div>
            
            <!-- 퇴실 -->
            <div class="flex items-start gap-2 bg-red-900/10 rounded-lg p-2 -mx-1">
              <span class="w-5 text-red-400 flex-shrink-0 mt-0.5">🚪</span>
              <div>
                <strong class="text-white">퇴실 시 필수:</strong>
                <p class="text-gray-300 mt-1">
                  전체 소등·에어컨 전원 OFF 후,<br>
                  <strong class="text-white">'#'</strong> 버튼으로 출입문을 잠궈주세요!
                </p>
              </div>
            </div>

            <!-- 주차 -->
            <div class="flex items-start gap-2">
              <span class="w-5 text-orange-400 flex-shrink-0 mt-0.5">🚗</span>
              <div>
                <strong class="text-white">주차 안내:</strong>
                <p class="text-gray-400 mt-1">
                  연습실 옆 주차장 주차 금지<br>
                  길가나 상가에 주차하고 오셔야 합니다
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div class="text-center text-xs text-gray-500 border-t border-gray-700 pt-3 sm:pt-4">
          Made with ❤️ for 스.피.커
        </div>
      </div>
    </footer>
  </div>
</template>

<script>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { FirebaseService } from './services/firebaseService'
import BookingCalendar from './components/BookingCalendar.vue'
import BookingForm from './components/BookingForm.vue'
import BookingModals from './components/BookingModals.vue'
import ToastNotification from './components/ToastNotification.vue'
import DayBookings from './components/DayBookings.vue'

export default {
  name: 'App',
  components: {
    BookingCalendar,
    BookingForm,
    BookingModals,
    ToastNotification,
    DayBookings
  },
  data() {
    return {
      doorPassword: import.meta.env.VITE_DOOR_PASSWORD || '****',
      roomPassword: import.meta.env.VITE_ROOM_PASSWORD || '****'
    };
  },
  setup() {
    // 모바일 뒤로가기 대응을 위한 히스토리 관리
    const modalHistory = ref([])
    
    // 히스토리에 모달 상태 추가
    const pushModalHistory = (modalType) => {
      modalHistory.value.push(modalType)
      window.history.pushState({ modal: modalType }, '', window.location.href)
    }
    
    // 뒤로가기 이벤트 처리
    const handlePopState = () => {
      if (modalHistory.value.length > 0) {
        const lastModal = modalHistory.value.pop()
        
        switch (lastModal) {
          case 'bookingForm':
            showBookingForm.value = false
            resetForm()
            break
          case 'bookingDetail':
            selectedBooking.value = null
            break
          case 'deleteModal':
            showDeleteModal.value = false
            bookingToDelete.value = null
            break
        }
        
        if (modalHistory.value.length === 0) {
          window.history.replaceState(null, '', window.location.href)
        }
      }
    }
    
    // 상태 관리
    let unsubscribe = null
    const currentMonthBookings = ref([])
    const initialLoading = ref(true)
    const monthLoading = ref(false)
    const formLoading = ref(false)
    const deleteLoading = ref(false)
    const loadingMessage = ref('연습실 예약 시스템을 준비하고 있습니다...')
    
    const newBooking = ref({
      date: '',
      startTime: '',
      endTime: '',
      name: '',
      purpose: ''
    })
    
    const editingId = ref(null)
    const showBookingForm = ref(false)
    const selectedBooking = ref(null)
    const showDeleteModal = ref(false)
    const bookingToDelete = ref(null)
    const timeConflictWarning = ref('')
    
    // 달력 관련
    const currentDate = ref(new Date())
    // 'YYYY-MM-DD'. 처음엔 오늘
    const toYMD = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const selectedDate = ref(toYMD(new Date()))

    // 선택한 날짜의 예약 (실시간 구독 데이터에서 바로 계산 → 다른 사람이 예약해도 즉시 반영)
    const selectedDateBookings = computed(() =>
      currentMonthBookings.value
        .filter(b => b.date === selectedDate.value)
        .sort((a, b) => a.startTime.localeCompare(b.startTime))
    )

    const selectDate = (dateString) => {
      selectedDate.value = dateString
    }
    
    // 토스트 알림
    const toast = ref({
      show: false,
      type: 'info',
      title: '',
      message: ''
    })

    const setupRealtimeSync = () => {
      if (unsubscribe) {
        unsubscribe()
      }

      const { startDate, endDate } = getMonthDateRange()

      unsubscribe = FirebaseService.subscribeToBookings(
        startDate,
        endDate,
        (bookings) => {
          currentMonthBookings.value = bookings.filter(booking =>
            booking && booking.id && booking.date && booking.name
          )

          if (initialLoading.value) {
            initialLoading.value = false
          }
          if (monthLoading.value) {
            monthLoading.value = false
          }
        },
        () => {
          initialLoading.value = false
          monthLoading.value = false
          showToast('error', '예약을 불러오지 못했어요', '잠시 후 다시 시도하거나 문의해 주세요')
        }
      )
    }

    // 월별 날짜 범위 계산
    const getMonthDateRange = (date = currentDate.value) => {
      const year = date.getFullYear()
      const month = date.getMonth()

      // BookingCalendar와 동일한 로직
      const firstDay = new Date(year, month, 1)
      const lastDay = new Date(year, month + 1, 0)

      // 달력에 표시되는 첫 번째 날 (일요일부터)
      const startDate = new Date(firstDay)
      startDate.setDate(startDate.getDate() - firstDay.getDay())

      // 달력에 표시되는 마지막 날 (토요일까지)
      const endDate = new Date(lastDay)
      endDate.setDate(endDate.getDate() + (6 - lastDay.getDay()))

      // YYYY-MM-DD 형식으로 변환
      const toYMD = d => {
        const year = d.getFullYear()
        const month = d.getMonth() + 1
        const day = d.getDate()
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
      }

      return {
        startDate: toYMD(startDate),  // 달력 첫 날 (이전 달 포함)
        endDate: toYMD(endDate)       // 달력 마지막 날 (다음 달 포함)
      }
    }

    // ── 폼에서 고른 날짜의 기존 예약 ──
    // 실시간 구독은 지금 달력에 보이는 범위만 받는다. 폼에서 다른 달 날짜를 고르면
    // 그 날 예약을 모르는 채로 겹침 검사를 하게 되어 중복 예약이 생길 수 있으므로 따로 불러온다.
    const outOfRangeBookings = ref([])

    const isDateLoaded = (date) => {
      const { startDate, endDate } = getMonthDateRange()
      return date >= startDate && date <= endDate
    }

    // 실패 시 null
    const fetchDayBookings = async (date) => {
      const res = await FirebaseService.getBookings(date, date)
      return res.success ? res.data : null
    }

    const formBookings = computed(() => {
      const date = newBooking.value.date
      if (!date) return []
      if (isDateLoaded(date)) return currentMonthBookings.value
      return outOfRangeBookings.value.filter(b => b.date === date)
    })

    watch(() => newBooking.value.date, async (date) => {
      if (!date || isDateLoaded(date)) return
      const list = await fetchDayBookings(date)
      // 응답 오는 사이 날짜를 또 바꿨으면 버림
      if (list && newBooking.value.date === date) {
        outOfRangeBookings.value = list
      }
    })

    // 시간을 분으로 변환 (24시간 기준, 단순화)
    const timeToMinutes = (time) => {
      // 24:00을 특별 처리
      if (time === '24:00') return 24 * 60
      
      const [hours, minutes] = time.split(':').map(Number)
      return hours * 60 + minutes
    }

    // 시간 겹침 확인 함수 (단순화)
    const isTimeOverlap = (start1, end1, start2, end2) => {
      const start1Min = timeToMinutes(start1)
      const end1Min = timeToMinutes(end1)
      const start2Min = timeToMinutes(start2)
      const end2Min = timeToMinutes(end2)

      return start1Min < end2Min && end1Min > start2Min
    }

    // 시간 충돌 확인 (단순화)
    const checkTimeConflict = () => {
      timeConflictWarning.value = ''
      
      if (!newBooking.value.date || !newBooking.value.startTime || !newBooking.value.endTime) {
        return
      }

      // 기본 유효성 검사: 종료시간이 시작시간보다 늦어야 함
      const startMin = timeToMinutes(newBooking.value.startTime)
      const endMin = timeToMinutes(newBooking.value.endTime)
      
      if (startMin >= endMin) {
        timeConflictWarning.value = '종료 시간은 시작 시간보다 늦어야 합니다'
        return
      }

      // 같은 날짜의 다른 예약들과 겹침 확인
      const conflicts = formBookings.value.filter(booking => {
        if (booking.id === editingId.value) return false
        if (booking.date !== newBooking.value.date) return false
        
        return isTimeOverlap(
          newBooking.value.startTime, 
          newBooking.value.endTime, 
          booking.startTime, 
          booking.endTime
        )
      })

      if (conflicts.length > 0) {
        const conflictNames = conflicts.map(b => b.name).join(', ')
        timeConflictWarning.value = `겹치는 예약이 있습니다: ${conflictNames}`
      }
    }

    // 초기 로딩
    const initialLoad = async () => {
      try {
        initialLoading.value = true
        loadingMessage.value = '이번 달 예약 데이터를 불러오고 있습니다...'

        // 실시간 동기화로 초기 로딩
        setupRealtimeSync()

      } catch (error) {
        console.error('초기 로딩 실패:', error)
        loadingMessage.value = '로딩에 실패했습니다'
        showToast('error', '초기화 실패', '페이지를 새로고침해주세요')
        setTimeout(() => {
          initialLoading.value = false
        }, 1000)
      }
    }

    // 예약 추가/수정
    const addBooking = async () => {
      // 날짜·시간은 readonly 입력/버튼이라 브라우저 required 검사가 안 걸림 → 직접 확인
      const { date, startTime, endTime } = newBooking.value
      if (!date || !startTime || !endTime) {
        showToast('warning', '입력 확인', '날짜와 시작·종료 시간을 선택해주세요')
        return
      }

      // 달력 범위 밖 날짜는 저장 직전에 그 날 예약을 새로 받아 다시 겹침 검사
      if (!isDateLoaded(date)) {
        formLoading.value = true
        const list = await fetchDayBookings(date)
        formLoading.value = false
        if (!list) {
          showToast('error', '확인 실패', '그 날 예약 현황을 불러오지 못했어요. 잠시 후 다시 시도해주세요')
          return
        }
        outOfRangeBookings.value = list
        checkTimeConflict()
      }

      if (timeConflictWarning.value) {
        showToast('warning', '시간 겹침', '다른 시간을 선택해주세요')
        return
      }

      try {
        formLoading.value = true

        const bookingData = {
          date: newBooking.value.date,
          startTime: newBooking.value.startTime,
          endTime: newBooking.value.endTime,
          name: newBooking.value.name.trim(),
          purpose: newBooking.value.purpose.trim()
        }

        let response
        if (editingId.value) {
          response = await FirebaseService.updateBooking(editingId.value, bookingData)
        } else {
          response = await FirebaseService.createBooking(bookingData)
        }

        if (response.success) {
          // Firebase 실시간 동기화로 자동 업데이트되므로 로컬 업데이트 불필요
          resetForm()
          closeBookingForm()
          showToast('success', '완료!', editingId.value ? '예약이 수정되었습니다' : '예약이 등록되었습니다')
        } else {
          throw new Error(response.error)
        }

      } catch (error) {
        console.error('예약 저장 실패:', error)
        showToast('error', '저장 실패', error.message)
      } finally {
        formLoading.value = false
      }
    }

    // 예약 삭제
    const deleteBooking = async () => {
      if (!bookingToDelete.value) {
        console.error('삭제할 예약이 선택되지 않음')
        return
      }

      try {
        deleteLoading.value = true

        const response = await FirebaseService.deleteBooking(bookingToDelete.value.id)

        if (response.success) {
          // Firebase 실시간 동기화로 자동 업데이트되므로 로컬 업데이트 불필요
          showDeleteModal.value = false
          selectedBooking.value = null
          bookingToDelete.value = null

          showToast('success', '삭제 완료', '예약이 삭제되었습니다')
        } else {
          throw new Error(response.error)
        }

      } catch (error) {
        console.error('예약 삭제 실패:', error)
        showToast('error', '삭제 실패', error.message)
      } finally {
        deleteLoading.value = false
      }
    }

    // 달 변경
    const changeMonth = async (direction) => {
      monthLoading.value = true

      // 1일 기준으로 이동 (31일에 setMonth 하면 다음 달을 건너뛰는 문제 방지)
      const cur = currentDate.value
      const newDate = new Date(cur.getFullYear(), cur.getMonth() + direction, 1)
      currentDate.value = newDate

      // 선택 날짜: 그 달에 오늘이 있으면 오늘, 아니면 1일
      const today = new Date()
      const isThisMonth = today.getFullYear() === newDate.getFullYear() && today.getMonth() === newDate.getMonth()
      selectedDate.value = toYMD(isThisMonth ? today : newDate)

      // 새로운 월에 대한 실시간 동기화 재설정
      setupRealtimeSync()
    }

    // 예약 폼 열기
    const openCreateBooking = (date = null) => {
      resetForm()
      if (date) {
        newBooking.value.date = date
        selectedDate.value = date
      }
      showBookingForm.value = true
      pushModalHistory('bookingForm')
    }

    // 예약 수정 폼 열기
    const openEditBooking = (booking) => {
      newBooking.value = { ...booking }
      editingId.value = booking.id
      selectedBooking.value = null
      showBookingForm.value = true
      pushModalHistory('bookingForm')
    }

    // 예약 폼 닫기
    const closeBookingForm = () => {
      showBookingForm.value = false
      resetForm()
      
      if (modalHistory.value[modalHistory.value.length - 1] === 'bookingForm') {
        modalHistory.value.pop()
        if (modalHistory.value.length > 0) {
          window.history.back()
        } else {
          window.history.replaceState(null, '', window.location.href)
        }
      }
    }

    // 삭제 확인
    const confirmDelete = (booking) => {
      bookingToDelete.value = booking
      selectedBooking.value = null
      showDeleteModal.value = true
      pushModalHistory('deleteModal')
    }

    // 삭제 취소
    const cancelDelete = () => {
      showDeleteModal.value = false
      bookingToDelete.value = null
      
      if (modalHistory.value[modalHistory.value.length - 1] === 'deleteModal') {
        modalHistory.value.pop()
        if (modalHistory.value.length > 0) {
          window.history.back()
        } else {
          window.history.replaceState(null, '', window.location.href)
        }
      }
    }

    // 폼 초기화
    const resetForm = () => {
      newBooking.value = {
        date: '',
        startTime: '',
        endTime: '',
        name: '',
        purpose: ''
      }
      editingId.value = null
      timeConflictWarning.value = ''
    }

    // 예약 상세 보기
    const showBookingDetail = (booking) => {
      selectedBooking.value = booking
      pushModalHistory('bookingDetail')
    }

    // 예약 상세 닫기
    const closeBookingDetail = () => {
      selectedBooking.value = null
      
      if (modalHistory.value[modalHistory.value.length - 1] === 'bookingDetail') {
        modalHistory.value.pop()
        if (modalHistory.value.length > 0) {
          window.history.back()
        } else {
          window.history.replaceState(null, '', window.location.href)
        }
      }
    }

    // 토스트 알림 표시
    const showToast = (type, title, message = '') => {
      toast.value = {
        show: true,
        type,
        title,
        message
      }
      
      setTimeout(() => {
        hideToast()
      }, 3000)
    }

    // 토스트 알림 숨기기
    const hideToast = () => {
      toast.value.show = false
    }

    // Watch - 시간 충돌 확인 (단순화)
    watch(() => newBooking.value.date, checkTimeConflict)
    watch(() => newBooking.value.startTime, checkTimeConflict)
    watch(() => newBooking.value.endTime, checkTimeConflict)
    watch(formBookings, checkTimeConflict)

    // 모달 열렸을 때 배경 스크롤 잠금
    const anyModalOpen = computed(() =>
      showBookingForm.value ||
      !!selectedBooking.value ||
      showDeleteModal.value
    )
    watch(anyModalOpen, (open) => {
      document.body.style.overflow = open ? 'hidden' : ''
    })

    // Lifecycle
    onMounted(async () => {
      await initialLoad()
      window.addEventListener('popstate', handlePopState)
    })
    
    onUnmounted(() => {
      if (unsubscribe) {
        unsubscribe()
      }
      window.removeEventListener('popstate', handlePopState)
      document.body.style.overflow = ''
    })

    return {
      // 상태
      currentMonthBookings,
      outOfRangeBookings,
      formBookings,
      initialLoading,
      monthLoading,
      formLoading,
      deleteLoading,
      loadingMessage,
      newBooking,
      editingId,
      showBookingForm,
      selectedDateBookings,
      selectedBooking,
      showDeleteModal,
      bookingToDelete,
      timeConflictWarning,
      currentDate,
      selectedDate,
      toast,
      
      // 메서드
      addBooking,
      deleteBooking,
      changeMonth,
      openCreateBooking,
      openEditBooking,
      closeBookingForm,
      confirmDelete,
      cancelDelete,
      selectDate,
      showBookingDetail,
      closeBookingDetail,
      showToast,
      hideToast
    }
  }
}
</script>

<style scoped>
/* 헤더(3.5rem)를 뺀 첫 화면 높이. svh 미지원 브라우저는 vh 로 대체 */
.first-screen {
  min-height: calc(min(100vh, 56rem) - 3.5rem);
  min-height: calc(min(100svh, 56rem) - 3.5rem);
}

.loading {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>