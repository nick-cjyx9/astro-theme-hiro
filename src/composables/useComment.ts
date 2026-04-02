import { actions } from "astro:actions";
import { computed, ref } from "vue";
import type { PostInteractiveDataResponse } from "../actions/handlers/post";
import type { safeUser } from "../types/schema";
import useAuth from "./useAuth";

export type CommentShape = PostInteractiveDataResponse["comments"][number];

export interface CommentNode extends CommentShape {
  children: CommentNode[];
}

export interface ThreadedComment {
  comment: CommentNode;
  depth: number;
}

interface SubmitCommentPayload {
  content: string;
  token: string;
  parentId?: number | null;
  user: safeUser;
}

const storageKey = (postPath: string) => `liked_${postPath}`;

const buildTree = (raw: PostInteractiveDataResponse["comments"]): CommentNode[] => {
  if (!raw.length) return [];
  const nodes = raw.map((comment) => ({ ...comment, children: [] as CommentNode[] }));
  const map = new Map<number, CommentNode>();
  const roots: CommentNode[] = [];
  for (const node of nodes) {
    map.set(node.id, node);
  }
  for (const node of nodes) {
    if (node.parent && map.has(node.parent)) {
      map.get(node.parent)!.children.push(node);
    } else {
      roots.push(node);
    }
  }
  const sortNodes = (list: CommentNode[]): CommentNode[] => {
    list.sort((a, b) => b.created_at - a.created_at);
    list.forEach((node) => {
      if (node.children.length) sortNodes(node.children);
    });
    return list;
  };
  return sortNodes(roots);
};

const flattenTree = (nodes: CommentNode[], depth = 0): ThreadedComment[] => {
  const flattened: ThreadedComment[] = [];
  nodes.forEach((node) => {
    flattened.push({ comment: node, depth });
    if (node.children.length) {
      flattened.push(...flattenTree(node.children, depth + 1));
    }
  });
  return flattened;
};

const collectDescendants = (comments: PostInteractiveDataResponse["comments"], commentId: number): Set<number> => {
  const targets = new Set<number>([commentId]);
  let updated = true;
  while (updated) {
    updated = false;
    for (const comment of comments) {
      if (comment.parent && targets.has(comment.parent) && !targets.has(comment.id)) {
        targets.add(comment.id);
        updated = true;
      }
    }
  }
  return targets;
};

const useComment = (postPath: string) => {
  const { withAuth } = useAuth();
  const interactiveData = ref<PostInteractiveDataResponse>();
  const status = ref<"loading" | "ready" | "error">("loading");
  const liked = ref(false);
  const deletingIds = ref<number[]>([]);

  const postId = computed(() => interactiveData.value?.id ?? null);
  const likes = computed(() => interactiveData.value?.likes ?? 0);
  const comments = computed(() => interactiveData.value?.comments ?? []);
  const commentsTree = computed(() => buildTree(comments.value));
  const threadedComments = computed(() => flattenTree(commentsTree.value));
  const commentsCount = computed(() => comments.value.length);

  const updateLikedFlag = () => {
    try {
      liked.value = localStorage.getItem(storageKey(postPath)) === "true";
    } catch {
      liked.value = false;
    }
  };

  const fetchInteractiveData = async () => {
    status.value = "loading";
    const { data, error } = await actions.getPostInteractiveData({ post_path: postPath });
    if (error || !data) {
      status.value = "error";
      return { error };
    }
    interactiveData.value = data;
    status.value = "ready";
    updateLikedFlag();
    return { data };
  };

  const likeCurrentPost = async () => {
    if (liked.value || !interactiveData.value) {
      return { data: interactiveData.value?.likes };
    }
    const existingLikes = interactiveData.value.likes;
    interactiveData.value = { ...interactiveData.value, likes: existingLikes + 1 };
    const { data, error } = await actions.likePost({ post_id: interactiveData.value.id });
    if (error || typeof data !== "number") {
      interactiveData.value = { ...interactiveData.value, likes: existingLikes };
      return { error };
    }
    liked.value = true;
    try {
      localStorage.setItem(storageKey(postPath), "true");
    } catch {
      /* ignore storage errors */
    }
    interactiveData.value = { ...interactiveData.value, likes: data };
    return { data };
  };

  const submitComment = async (payload: SubmitCommentPayload) => {
    if (!interactiveData.value) {
      return { error: new Error("Post data is not loaded yet.") };
    }
    const formData = new FormData();
    formData.set("post_id", interactiveData.value.id.toString());
    formData.set("content", payload.content);
    formData.set("token", payload.token);
    if (payload.parentId !== undefined && payload.parentId !== null) {
      formData.set("parent_id", payload.parentId.toString());
    }
    const { data, error } = await withAuth(() => actions.addComment(formData));
    if (error || !data) {
      return { error };
    }
    const appended = {
      id: data.id,
      parent: data.parent,
      content: data.content,
      created_at: data.created_at,
      user: {
        id: payload.user.id,
        nickname: payload.user.nickname,
        email: payload.user.email,
      },
    } satisfies PostInteractiveDataResponse["comments"][number];
    interactiveData.value = {
      ...interactiveData.value,
      comments: [...interactiveData.value.comments, appended],
    };
    return { data: appended };
  };

  const deleteComment = async (commentId: number) => {
    if (!interactiveData.value) {
      return { error: new Error("Post data is not loaded yet.") };
    }
    if (!deletingIds.value.includes(commentId)) {
      deletingIds.value = [...deletingIds.value, commentId];
    }
    const { error } = await withAuth(() => actions.deleteComment({ comment_id: commentId }));
    if (!error) {
      const targets = collectDescendants(interactiveData.value.comments, commentId);
      interactiveData.value = {
        ...interactiveData.value,
        comments: interactiveData.value.comments.filter((comment) => !targets.has(comment.id)),
      };
    }
    deletingIds.value = deletingIds.value.filter((id) => id !== commentId);
    return { error };
  };

  return {
    status,
    liked,
    likes,
    postId,
    commentsCount,
    threadedComments,
    fetchInteractiveData,
    likeCurrentPost,
    submitComment,
    deleteComment,
    deletingIds,
  };
};

export default useComment;
