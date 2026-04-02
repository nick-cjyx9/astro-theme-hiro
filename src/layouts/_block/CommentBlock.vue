<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef } from "vue";
import VueTurnstile from "vue-turnstile";
import UserDialog from "../../components/UserDialog.vue";
import useAuth from "../../composables/useAuth";
import type { CommentShape } from "../../composables/useComment";
import useComment from "../../composables/useComment";
import useNotification from "../../composables/useNotification";

const { currentUser } = useAuth();
const { notify } = useNotification();

const { postID: postPath, siteKey } = defineProps<{
  postID: string;
  siteKey: string;
}>();

const {
  status,
  liked,
  likes,
  commentsCount,
  threadedComments,
  fetchInteractiveData,
  likeCurrentPost,
  submitComment,
  deleteComment,
  deletingIds,
} = useComment(postPath);

const captchaComp = useTemplateRef("captcha-comp");
const commentTextarea = useTemplateRef<HTMLTextAreaElement>("comment-content");
const captchaToken = ref("");
const commentContent = ref("");
const submitting = ref(false);
const replyingTo = ref<CommentShape | null>(null);

const isLoading = computed(() => status.value === "loading");
const isErrored = computed(() => status.value === "error");
const isReady = computed(() => status.value === "ready");
const hasNoComments = computed(() => isReady.value && commentsCount.value === 0);
const deletingSet = computed(() => new Set(deletingIds.value));

const focusComposer = () => nextTick(() => commentTextarea.value?.focus());

const resetComposerState = () => {
  commentContent.value = "";
  replyingTo.value = null;
  captchaToken.value = "";
  captchaComp.value?.reset();
};

const handleCommentSubmit = async () => {
  if (!currentUser.value) {
    notify("Please login to leave a comment.", "error");
    return;
  }
  if (!commentContent.value.trim()) {
    notify("Comment cannot be empty.", "error");
    return;
  }
  if (!captchaToken.value) {
    notify("Please complete the CAPTCHA challenge.", "error");
    return;
  }
  submitting.value = true;
  const { error } = await submitComment({
    content: commentContent.value.trim(),
    token: captchaToken.value,
    parentId: replyingTo.value?.id,
    user: currentUser.value,
  });
  submitting.value = false;
  if (error) {
    notify(error.message || "Failed to submit comment.", "error");
    return;
  }
  resetComposerState();
  notify("Comment submitted successfully!", "success");
};

const handleDelete = async (commentId: number) => {
  const { error } = await deleteComment(commentId);
  if (error) {
    notify(error.message || "Failed to delete comment.", "error");
  }
};

const startReply = (comment: CommentShape) => {
  if (!currentUser.value) {
    notify("Please login before replying.", "error");
    return;
  }
  replyingTo.value = comment;
  focusComposer();
};

const cancelReply = () => {
  replyingTo.value = null;
};

const canDelete = (comment: CommentShape) => {
  if (!currentUser.value) return false;
  if (currentUser.value.is_admin) return true;
  return comment.user.id === currentUser.value.id;
};

const deletingComment = (commentId: number) => deletingSet.value.has(commentId);

const formatDate = (ts: number) => new Date(ts).toLocaleString();

onMounted(async () => {
  await fetchInteractiveData();
});
</script>

<template>
  <div class="w-full flex flex-col mt-10 slide-enter-content">
    <div v-if="isLoading" class="flex items-center gap-2 opacity-80 mx-auto">
      <span class="icon-[mynaui--spinner] animate-spin w-6 h-6"></span>
      <span class="text-sm">Loading comments…</span>
    </div>

    <div v-else-if="isErrored" class="flex items-center gap-2 mx-auto text-sm opacity-80">
      <span class="icon-[streamline-pixel--internet-network-cloud-error] w-6 h-6"></span>
      <span>Failed to load comments</span>
      <button
        @click="fetchInteractiveData"
        class="border-b border-border dark:border-dark-border hover:opacity-100 transition-opacity"
      >retry</button>
    </div>

    <div v-else>
      <div class="flex flex-col gap-4">
        <div class="flex flex-col gap-2">
            <button
              class="group flex gap-2 items-center opacity-80 border border-border dark:border-dark-border py-3 px-4 rounded-sm mx-auto transition-[background-color,opacity,color]"
              :class="liked ? 'bg-[rgba(255,122,122,0.1)] cursor-not-allowed' : 'hover:bg-[rgba(255,122,122,0.1)]'"
              @click="likeCurrentPost"
              :disabled="liked"
            >
            <span :class="liked ? 'text-red-400 icon-[line-md--heart-filled]' : 'group-hover:text-red-400 icon-[line-md--heart] group-hover:icon-[line-md--heart-filled]'"></span>
            <span :class="liked ? 'text-red-400' : 'group-hover:text-red-400'">Like{{ liked ? 'd' : '' }} {{ likes }}</span>
          </button>
          <p class="opacity-60 text-center text-sm">{{ commentsCount }} comment{{ commentsCount === 1 ? '' : 's' }}</p>
        </div>

        <div class="flex flex-col gap-3">
          <h2 class="text-[1.675em] opacity-80">Comments</h2>
          <div class="flex flex-col gap-2">
            <div v-if="replyingTo" class="flex items-center justify-between border border-dashed border-border dark:border-dark-border rounded-sm px-3 py-2 text-sm">
              <div class="flex flex-col">
                <span class="opacity-80">Replying to {{ replyingTo.user.nickname }}</span>
                <span class="opacity-60 truncate max-w-64">“{{ replyingTo.content }}”</span>
              </div>
              <button class="opacity-70 hover:opacity-100 transition-opacity" type="button" @click="cancelReply">Cancel</button>
            </div>
            <textarea
              ref="comment-content"
              v-model="commentContent"
              name="comment"
              aria-label="Comment content"
              class="w-full min-h-24 rounded-md border border-border dark:border-dark-border p-3 bg-transparent outline-none focus-visible:ring-1 focus-visible:ring-border dark:focus-visible:ring-dark-border resize-y transition-shadow duration-200"
              :placeholder="currentUser ? 'Share your thoughts…' : 'Login to leave a comment'"
              :disabled="!currentUser || submitting"
              autocomplete="off"
            ></textarea>
            <div class="flex items-center justify-between flex-wrap gap-4" v-if="currentUser">
              <VueTurnstile
                :site-key="siteKey"
                class="scale-90 -translate-x-[5%]"
                v-model="captchaToken"
                ref="captcha-comp"
              />
              <button
                class="inline-flex items-center gap-2 px-4 py-2 opacity-80 border border-border dark:border-dark-border rounded-sm hover:opacity-100 transition-opacity disabled:opacity-60 disabled:hover:opacity-60"
                type="button"
                :disabled="submitting || !captchaToken"
                @click="handleCommentSubmit"
              >
                {{ submitting ? 'Submitting…' : 'Submit' }}
                <span class="icon-[mingcute--send-line] w-5 h-5"></span>
              </button>
            </div>
            <div v-else class="w-full flex justify-end">
              <button
                class="inline-flex items-center gap-2 px-4 py-2 opacity-80 border border-border dark:border-dark-border rounded-sm hover:opacity-100 transition-opacity"
                id="login-btn"
                commandfor="user-dialog"
                command="show-modal"
                type="button"
              >
                Login to Comment
                <span class="icon-[iconoir--user] w-5 h-5"></span>
              </button>
            </div>
          </div>
        </div>

        <div v-if="hasNoComments" class="opacity-70 text-center border border-dashed border-border dark:border-dark-border py-8 rounded-sm flex flex-col items-center gap-2">
           <span class="icon-[fluent--chat-sparkle-24-regular] w-8 h-8 opacity-70"></span>
          Be the first to share your thoughts!
        </div>

        <ul v-else class="pl-0 divide-y divide-border slide-enter-content dark:divide-dark-border">
          <li
            v-for="entry in threadedComments"
            :key="entry.comment.id"
            :id="`comment-${entry.comment.id}`"
            class="py-6 flex flex-col gap-2"
            :style="{ paddingLeft: `${entry.depth * 1.5}rem` }"
          >
            <div class="flex items-center gap-3 text-sm">
              <span class="font-medium opacity-80">{{ entry.comment.user.nickname }}</span>
              <time :datetime="new Date(entry.comment.created_at).toUTCString()" class="opacity-60">
                {{ formatDate(entry.comment.created_at) }}
              </time>
            </div>
            <p class="whitespace-pre-wrap leading-6">{{ entry.comment.content }}</p>
            <div class="flex gap-4 text-xs opacity-70">
              <button
                v-if="currentUser"
                class="hover:opacity-100 transition-opacity hover:underline"
                type="button"
                @click="startReply(entry.comment)"
              >Reply</button>
              <button
                v-if="canDelete(entry.comment)"
                class="hover:opacity-100 transition-opacity hover:underline"
                type="button"
                :disabled="deletingComment(entry.comment.id)"
                @click="handleDelete(entry.comment.id)"
              >
                {{ deletingComment(entry.comment.id) ? 'Deleting…' : 'Delete' }}
              </button>
            </div>
          </li>
        </ul>
      </div>
    </div>
  </div>
  <UserDialog />
</template>
