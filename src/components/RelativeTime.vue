<script setup lang="ts">
import { computed, nextTick } from "vue";
import { formatRelativeTime } from "../utils/date";

const { time } = defineProps<{ time: Date }>();
const relativeTime = computed(() => formatRelativeTime(time));
</script>

<template>
  <time :datetime="time.toTimeString()">{{ relativeTime }}</time>
</template>
