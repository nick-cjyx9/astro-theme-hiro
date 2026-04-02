import { ref } from "vue";

const message = ref("");
const isVisible = ref(false);
const type = ref<"info" | "error" | "success">("info");

export default function useNotification() {
  const notify = (msg: string, t: "info" | "error" | "success" = "info") => {
    message.value = msg;
    type.value = t;
    isVisible.value = true;
    setTimeout(() => {
      isVisible.value = false;
    }, 3000);
  };

  return {
    message,
    isVisible,
    type,
    notify,
  };
}
