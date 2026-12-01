<template>
  <div 
    v-if="toast.show" 
    class="fixed top-3 left-3 right-3 sm:left-auto sm:right-4 sm:w-96 z-[70] transition-all duration-300 transform"
    :class="toast.show ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'"
  >
    <div 
      class="pl-4 pr-2 py-3 rounded-xl shadow-lg flex items-center gap-3"
      :class="{
        'bg-green-500 text-white': toast.type === 'success',
        'bg-red-500 text-white': toast.type === 'error',
        'bg-blue-500 text-white': toast.type === 'info',
        'bg-amber-500 text-white': toast.type === 'warning'
      }"
    >
      <div class="text-xl">
        {{ toast.type === 'success' ? '✅' : toast.type === 'error' ? '❌' : toast.type === 'warning' ? '⚠️' : 'ℹ️' }}
      </div>
      <div class="flex-1">
        <div class="font-semibold">{{ toast.title }}</div>
        <div v-if="toast.message" class="text-sm opacity-90">{{ toast.message }}</div>
      </div>
      <button @click="$emit('hideToast')" aria-label="닫기" class="w-11 h-11 shrink-0 flex items-center justify-center text-white/90 hover:text-white text-2xl">
        ×
      </button>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ToastNotification',
  props: {
    toast: {
      type: Object,
      required: true
    }
  },
  emits: ['hideToast']
}
</script>