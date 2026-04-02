<script setup lang="ts">
import useNotification from "../composables/useNotification";

const { message, isVisible, type } = useNotification();
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="transform translate-y-4 opacity-0"
    enter-to-class="transform translate-y-0 opacity-100"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="transform translate-y-0 opacity-100"
    leave-to-class="transform translate-y-4 opacity-0"
  >
    <div
      v-if="isVisible"
      class="fixed bottom-6 left-1/2 -translate-x-1/2 z-200 px-6 py-3 rounded-lg shadow-lg border backdrop-blur-sm flex items-center gap-2 max-w-[90vw]"
      :class="{
        'bg-blue-50/90 text-blue-600 border-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:border-blue-800': type === 'info',
        'bg-red-50/90 text-red-600 border-red-200 dark:bg-red-900/50 dark:text-red-200 dark:border-red-800': type === 'error',
        'bg-green-50/90 text-green-600 border-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-800': type === 'success',
      }"
      role="status"
      aria-live="polite"
    >
      <span class="text-sm font-medium">{{ message }}</span>
    </div>
  </Transition>
</template>
