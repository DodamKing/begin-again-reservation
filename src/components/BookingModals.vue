<template>
  <!-- 선택된 예약 상세 모달 -->
  <div v-if="selectedBooking" 
       class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
       @click.self="$emit('closeBookingDetail')">
    <div class="bg-white rounded-xl p-5 sm:p-6 w-full max-w-md">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-bold text-gray-900">예약 상세</h3>
        <button @click="$emit('closeBookingDetail')" aria-label="닫기" class="-mr-2 w-11 h-11 flex items-center justify-center rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 text-xl">
          ✕
        </button>
      </div>
      
      <dl class="space-y-3 mb-6 text-base">
        <div class="flex gap-4">
          <dt class="w-14 shrink-0 text-sm font-medium text-gray-500 leading-6">예약자</dt>
          <dd class="font-semibold text-gray-900 break-all">{{ selectedBooking.name }}</dd>
        </div>
        <div class="flex gap-4">
          <dt class="w-14 shrink-0 text-sm font-medium text-gray-500 leading-6">날짜</dt>
          <dd class="text-gray-900">{{ formatDate(selectedBooking.date) }}</dd>
        </div>
        <div class="flex gap-4">
          <dt class="w-14 shrink-0 text-sm font-medium text-gray-500 leading-6">시간</dt>
          <dd class="text-gray-900 tabular-nums">{{ selectedBooking.startTime }} ~ {{ selectedBooking.endTime }}</dd>
        </div>
        <div class="flex gap-4">
          <dt class="w-14 shrink-0 text-sm font-medium text-gray-500 leading-6">목적</dt>
          <dd class="text-gray-900 break-words min-w-0">{{ selectedBooking.purpose }}</dd>
        </div>
      </dl>

      <div class="flex gap-3">
        <button 
          @click="$emit('deleteBooking', selectedBooking)"
          class="flex-1 h-12 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors font-semibold"
        >
          삭제
        </button>
        <button 
          @click="$emit('editBooking', selectedBooking)"
          class="flex-[2] h-12 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
        >
          수정하기
        </button>
      </div>
    </div>
  </div>

  <!-- 삭제 확인 모달 -->
  <div
    v-if="showDeleteModal"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    @click.self="$emit('cancelDelete')"
  >
    <div class="bg-white rounded-xl p-5 sm:p-6 w-full max-w-sm">
      <h3 class="text-lg font-bold text-gray-900 mb-2">예약 삭제</h3>
      <p class="text-base text-gray-600 mb-6">이 예약을 정말 삭제하시겠습니까?</p>

      <div class="flex gap-3">
        <button
            :disabled="deleteLoading"
            @click="$emit('cancelDelete')"
            class="flex-1 h-12 rounded-lg font-semibold bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-60">
            취소
        </button>
        <button
            :disabled="deleteLoading"
            @click="$emit('confirmDelete')"
            class="flex-1 h-12 flex items-center justify-center rounded-lg
                    text-white font-semibold transition
                    bg-red-600 hover:bg-red-700 disabled:bg-red-400">
            <span v-if="!deleteLoading">삭제</span>
            <span v-else
                    class="animate-spin w-4 h-4 border-2 border-white
                            border-t-transparent rounded-full"></span>
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { onMounted, onUnmounted } from 'vue'

export default {
  name: 'BookingModals',
  props: {
    selectedBooking: {
      type: Object,
      default: null
    },
    showDeleteModal: {
      type: Boolean,
      default: false
    },
    deleteLoading   : { type:Boolean, default:false }
  },
  emits: ['closeBookingDetail', 'editBooking', 'deleteBooking', 'confirmDelete', 'cancelDelete'],
  setup(props, { emit }) {
    const formatDate = (dateStr) => {
      const date = new Date(dateStr)
      const options = { 
        month: 'long', 
        day: 'numeric', 
        weekday: 'short' 
      }
      return date.toLocaleDateString('ko-KR', options)
    }

    // ESC 키로 모달 닫기
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        if (props.selectedBooking) {
          emit('closeBookingDetail')
        } else if (props.showDeleteModal) {
          emit('cancelDelete')
        }
      }
    }

    onMounted(() => {
      document.addEventListener('keydown', handleEsc)
    })

    onUnmounted(() => {
      document.removeEventListener('keydown', handleEsc)
    })

    return {
      formatDate
    }
  }
}
</script>