<script setup lang="ts">
import { actions } from "astro:actions";
import { ref, useTemplateRef } from "vue";
import useAuth from "../composables/useAuth";
import useNotification from "../composables/useNotification";
import PopupDialog from "./PopupDialog.vue";

const { notify } = useNotification();
const { loginUser } = useAuth();
const isRegistering = ref(false);
const isSubmitting = ref(false);
const needsAdminPassword = ref(false);
const userForm = useTemplateRef<HTMLFormElement>("user-form");
const userDialog = useTemplateRef("user-dialog");

function goBackToLogin() {
  isRegistering.value = false;
  needsAdminPassword.value = false;
}

async function handleSubmit() {
  if (!isRegistering.value) {
    isSubmitting.value = true;
    const formData = new FormData(userForm.value!);
    const { data, error } = await actions.loginUser(formData);
    if (!data || error) {
      if (error?.code === "NOT_FOUND") {
        isRegistering.value = true;
        needsAdminPassword.value = false;
        isSubmitting.value = false;
        notify("User not found. Please fill in additional details to register.", "error");
        return;
      }
      if (error?.code === "UNAUTHORIZED" && error.message === "Admin password required") {
        needsAdminPassword.value = true;
        isSubmitting.value = false;
        notify("This account requires a password.", "error");
        return;
      }
      notify(error?.message || "An unknown error occurred.", "error");
      isSubmitting.value = false;
      return;
    } else {
      loginUser(data);
      isSubmitting.value = false;
      userDialog.value?.dialog?.close();
    }
  } else {
    isSubmitting.value = true;
    const formData = new FormData(userForm.value!);
    const { data, error } = await actions.registerUser(formData);
    if (!data || error) {
      notify(error?.message || "An unknown error occurred during registration.", "error");
      isSubmitting.value = false;
      return;
    } else {
      loginUser(data);
      isSubmitting.value = false;
      userDialog.value?.dialog?.close();
    }
  }
}
</script>

<template>
  <!-- https://developer.mozilla.org/en-US/docs/Web/API/HTMLDialogElement/closedBy#closerequest -->
  <PopupDialog
    id="user-dialog"
    closedby="closerequest"
    ref="user-dialog"
  >
    <div class="flex justify-between mb-3">
      <h2 class="text-xl">Login as…</h2>
      <button 
        commandfor="user-dialog"
        command="close"
        aria-label="Close dialog"
        class="p-2 hover:bg-btn-secondary dark:hover:bg-dark-btn-secondary rounded-full transition-colors cursor-pointer"
      >
        <span class="icon-[line-md--close] w-5 h-5 block"></span>
      </button>
    </div>
    
    <form ref="user-form" class="flex flex-col space-y-4 opacity-80" @submit.prevent="handleSubmit()">
      <div class="flex flex-col gap-1.5">
        <label for="user-email" class="text-sm font-medium opacity-80">Email</label>
        <input
          type="email" 
          id="user-email" 
          name="email" 
          required 
          @input="needsAdminPassword = false"
          autocomplete="email"
          spellcheck="false"
          class="w-full px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          placeholder="e.g. hatsunemiku@example.com" 
        />
        <small class="opacity-80">If there isn't an account, we'll create one.</small>
      </div>
      
      <div v-if="needsAdminPassword && !isRegistering" class="flex flex-col gap-1.5">
        <label for="user-password" class="text-sm font-medium opacity-80">Password</label>
        <input
          type="password" 
          id="user-password" 
          name="password" 
          :required="needsAdminPassword"
          autocomplete="current-password"
          class="w-full px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500/50"
          placeholder="Enter admin password" 
        />
      </div>
      
      <div v-if="isRegistering" class="flex flex-col gap-4">
        <div class="flex flex-col gap-1.5">
          <label for="user-nickname" class="text-sm font-medium opacity-80">Nickname</label>
          <input
            type="text" 
            id="user-nickname" 
            name="nickname" 
            required 
            autocomplete="nickname"
            class="w-full px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            placeholder="Miku" 
          />
        </div>
        <div class="flex flex-col gap-1.5">
          <label for="user-website" class="text-sm font-medium opacity-80">Website (Optional)</label>
          <input
            type="url" 
            id="user-website" 
            name="website" 
            autocomplete="url"
            class="w-full px-3 py-2 rounded-md border border-gray-200 dark:border-gray-700 bg-transparent transition-shadow focus:outline-none focus:ring-2 focus:ring-blue-500/50"
            placeholder="https://example.com" 
          />
        </div>
      </div>

      <button 
        type="submit" 
        :disabled="isSubmitting"
        class="mt-1 px-4 py-2.5 bg-black dark:bg-white text-white dark:text-black rounded-lg font-medium
        hover:opacity-80 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {{ isSubmitting ? (isRegistering ? 'Registering…' : 'Logging in…') : (isRegistering ? 'Register & Login' : 'Login') }}
      </button>
      <button 
        type="button" 
        v-show="isRegistering"
        @click="goBackToLogin"
        :disabled="isSubmitting"
        class="mt-1 px-4 py-2.5 bg-black dark:bg-white text-white dark:text-black rounded-lg font-medium
        hover:opacity-80 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Go back to Login
      </button>
    </form>
  </PopupDialog>
</template>
