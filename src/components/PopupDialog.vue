<script setup lang="ts">
import { useTemplateRef } from "vue";

const dialog = useTemplateRef<HTMLDialogElement>("dialog");

defineExpose({ dialog });
</script>

<template>
  <Teleport to="body">
    <!-- https://chrome.dev/css-wrapped-2025/#invoker-commands -->
    <dialog
      v-bind="$attrs"
      ref="dialog"
      class="bg-background dark:bg-dark-editor-background text-text-primary dark:text-dark-text-primary z-100
        p-6 rounded-md shadow-sm w-full max-w-[92vw] md:max-w-md m-auto backdrop:bg-black/50 backdrop:backdrop-blur-sm overscroll-contain"
    >
      <slot />
    </dialog>
  </Teleport>
</template>

<style scoped>
  dialog {
    opacity: 0;
    transform: translateY(20px) scale(0.95);
  }

  @media (prefers-reduced-motion: no-preference) {
    dialog {
      transition: 
        opacity 0.3s ease, 
        transform 0.3s ease, 
        overlay 0.3s ease allow-discrete, 
        display 0.3s ease allow-discrete;
    }
  }

  dialog[open] {
    opacity: 1;
    transform: translateY(0) scale(1);
  }

  @starting-style {
    dialog[open] {
      opacity: 0;
      transform: translateY(20px) scale(0.95);
    }
  }

  dialog::backdrop {
    background-color: rgba(0, 0, 0, 0);
    backdrop-filter: blur(0);
  }

  @media (prefers-reduced-motion: no-preference) {
    dialog::backdrop {
      transition: 
        display 0.3s allow-discrete, 
        overlay 0.3s allow-discrete, 
        background-color 0.3s, 
        backdrop-filter 0.3s;
    }
  }

  dialog[open]::backdrop {
    background-color: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
  }

  @starting-style {
    dialog[open]::backdrop {
      background-color: rgba(0, 0, 0, 0);
      backdrop-filter: blur(0);
    }
  }
</style>
