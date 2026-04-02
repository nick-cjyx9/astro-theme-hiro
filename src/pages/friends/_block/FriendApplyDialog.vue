<script setup lang="ts">
import { actions } from "astro:actions";
import { ref, useTemplateRef } from "vue";
import PopupDialog from "../../../components/PopupDialog.vue";
import useNotification from "../../../composables/useNotification";

const { notify } = useNotification();
const isSubmitting = ref(false);
const applyForm = useTemplateRef<HTMLFormElement>("apply-form");
const dialog = useTemplateRef("friend-apply-dialog");

const handleSubmit = async () => {
  isSubmitting.value = true;
  const submitFormData = new FormData(applyForm.value!);
  try {
    const { error } = await actions.sendFriendForm(submitFormData);
    if (!error) {
      dialog.value?.dialog?.close();
    } else {
      notify(error.message || "Submission failed, please try again later.", "error");
    }
  } catch (err) {
    notify("An unexpected error occurred.", "error");
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <PopupDialog 
    closedby="closerequest"
    ref="friend-apply-dialog"
    id="friend-apply-dialog"
  >
    <div class="flex justify-between items-center mb-3">
      <h2 class="text-xl">Apply for Friend Link</h2>
      <button 
        command="close"
        commandfor="friend-apply-dialog"
        aria-label="Close dialog"
        class="p-2 hover:bg-btn-secondary dark:hover:bg-dark-btn-secondary rounded-full transition-colors cursor-pointer"
      >
        <span class="icon-[line-md--close] w-5 h-5 block"></span>
      </button>
    </div>
    
    <form @submit.prevent="handleSubmit" ref="apply-form" class="flex flex-col space-y-4 opacity-80">
      <div class="flex flex-col gap-1.5">
        <label for="friend-title" class="text-sm font-medium opacity-80">
          Site Title <span class="text-red-500">*</span>
        </label>
        <input 
          type="text" 
          id="friend-title" 
          name="title" 
          required 
          autocomplete="off"
          class="w-full px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
          placeholder="e.g. Foobar's blog" 
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="friend-link" class="text-sm font-medium opacity-80">
          URL <span class="text-red-500">*</span>
        </label>
        <input
          type="url" 
          id="friend-link" 
          name="link" 
          required 
          autocomplete="url"
          class="w-full px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
          placeholder="https://example.com" 
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="friend-description" class="text-sm font-medium opacity-80">
          Description <span class="text-red-500">*</span>
        </label>
        <textarea
          id="friend-description" 
          name="description" 
          required 
          rows="3" 
          class="w-full px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-none" 
          placeholder="I'm a teapot…"
        ></textarea>
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="friend-avatar" class="text-sm font-medium opacity-80">Avatar</label>
        <input
          type="url" 
          id="friend-avatar" 
          name="avatar" 
          autocomplete="url"
          class="w-full px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
          placeholder="https://example.com/avatar.png" 
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="friend-mail" class="text-sm font-medium opacity-80">Email</label>
        <input
          type="email" 
          id="friend-mail" 
          name="mail" 
          autocomplete="email"
          spellcheck="false"
          class="w-full px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500/50" 
          placeholder="contact@example.com" 
        />
      </div>

      <button 
        type="submit"
        :disabled="isSubmitting"
        class="mt-1 px-4 py-2.5 bg-black dark:bg-white text-white dark:text-black rounded-lg font-medium hover:opacity-80 transition-opacity cursor-pointer flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ isSubmitting ? 'Submitting…' : 'Submit' }}
      </button>
    </form>
  </PopupDialog>
</template>
