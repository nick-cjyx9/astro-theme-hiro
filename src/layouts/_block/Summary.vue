<script setup lang="ts">
import { actions } from "astro:actions";
import { onMounted } from "vue";

const { getSummary } = actions;
const { path } = defineProps<{ path: string }>();
onMounted(async () => {
  await getSummary({ path });
});
</script>
<template>
<div class="mt-4 flex items-center gap-1 text-sm opacity-60">
  <button disabled aria-label="Generate AI summary" class="p-2 hover:bg-btn-secondary dark:hover:bg-dark-btn-secondary rounded-full flex items-center justify-center">
    <span class="w-5 h-5 icon-[mdi--robot-outline]"></span>
    <span class="w-5 h-5 icon-[line-md--loading-loop] hidden"></span>
  </button>
  <span>Click to get an AI summary for this post</span>
  <!-- TODO: my blog is wafed by cf d1, so AI summary cannot be generated,
       TODO: I don't wanna make a big shit to choke my building process, so WIP for now. -->
</div>
</template>
