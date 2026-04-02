import { ActionError, defineAction } from "astro:actions";
import { z } from "astro:schema";
import { eq } from "drizzle-orm";
import { Resend } from "resend";
import sanitizeHtml from "sanitize-html";
import { ENABLE_COMMENTS, ENABLE_EMAIL_NOTIFICATIONS, SITE_URL } from "../../consts.ts";
import { comments, posts } from "../../db/schema";
import type { Post } from "../../types/schema";
import { buildCommentNotificationEmail, buildReplyNotificationEmail } from "../helpers/EmailBuilder";
import { global_ctx, requireAuth, unhandledError } from "../helpers/helper";
import TurnstileValidator from "../helpers/TurnstileValidator";

const updateLLMSummary = async (post: Post) => {
  try {
    const llm_service = global_ctx.ENV.AI;
    if (!llm_service || typeof llm_service === "string") throw new Error("LLM service is not configured");
    const messages = [
      {
        role: "system",
        content: "You are a helpful assistant.",
      },
      {
        role: "user",
        content: `Summarize this blog in the same language as the content's to one paragraph. \n ${post.contents}`,
      },
    ];
    const response = await llm_service.run("@cf/qwen/qwq-32b", {
      messages,
      max_tokens: 4096,
    });
    let summary: string = response?.response;
    if (summary.split("</think>").length > 1) {
      summary = summary.split("</think>")[1].trim();
    }
    await global_ctx.DB.update(posts)
      .set({
        summary,
        summary_version: post.contents_hash,
      })
      .where(eq(posts.id, post.id));
    return { summary };
  } catch (err: unknown) {
    if (err instanceof ActionError) throw err;
    throw unhandledError(err);
  }
};

const ensureCommentsEnabled = () => {
  if (!ENABLE_COMMENTS) {
    throw new ActionError({
      code: "FORBIDDEN",
      message: "Comments feature is disabled by site configuration.",
    });
  }
};

// Get Post (No Authentication)
// TODO: cache this
const getPostInteractiveData = defineAction({
  input: z.object({
    post_path: z.string().min(1).max(100),
  }),
  async handler(input) {
    try {
      ensureCommentsEnabled();
      const this_post = await global_ctx.DB.query.posts.findFirst({
        where: eq(posts.path, input.post_path),
        with: {
          comments: {
            with: {
              user: true,
            },
          },
        },
      });
      if (!this_post) {
        throw new ActionError({
          code: "NOT_FOUND",
          message: "Post not found on server, please contact the admin to fix it!",
        });
      } else {
        return {
          id: this_post.id,
          likes: this_post.likes,
          comments: this_post.comments.map((comment) => ({
            id: comment.id,
            parent: comment.parent,
            content: comment.content,
            created_at: comment.created_at,
            user: {
              id: comment.user.id,
              nickname: comment.user.nickname,
              email: comment.user.email,
            },
          })),
        };
      }
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

export interface PostInteractiveDataResponse {
  id: number;
  likes: number;
  comments: Array<{
    id: number;
    parent: number | null;
    content: string;
    created_at: number;
    user: {
      nickname: string;
      id?: number;
      email?: string;
    };
  }>;
}

const getSummary = defineAction({
  input: z.object({
    path: z.string().min(1).max(100),
  }),
  async handler(input) {
    try {
      const this_post = await global_ctx.DB.query.posts.findFirst({
        where: eq(posts.path, input.path),
      });
      if (!this_post) {
        throw new ActionError({
          code: "NOT_FOUND",
          message: "Post not found on server, please contact the admin to fix it!",
        });
      } else {
        if (!this_post.summary || !this_post.summary_version || this_post.summary_version !== this_post.contents_hash) {
          return await updateLLMSummary(this_post as Post);
        } else {
          return { summary: this_post.summary };
        }
      }
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

// Post interactions
const likePost = defineAction({
  input: z.object({
    post_id: z.number().int().min(1),
  }),
  async handler(input) {
    try {
      ensureCommentsEnabled();
      const this_post = await global_ctx.DB.query.posts.findFirst({
        where: eq(posts.id, input.post_id),
      });
      if (!this_post) {
        throw new ActionError({ code: "NOT_FOUND", message: "Post not found" });
      }
      const newer = await global_ctx.DB.update(posts)
        .set({ likes: this_post.likes + 1 })
        .where(eq(posts.id, input.post_id))
        .returning();
      return newer[0].likes;
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

const addComment = defineAction({
  accept: "form",
  input: z.object({
    post_id: z.number().int().min(1),
    parent_id: z.number().int().min(0).optional(),
    content: z.string().min(1).max(500),
    token: z.string().min(1),
  }),
  async handler(input, ctx) {
    try {
      ensureCommentsEnabled();
      const user = requireAuth(ctx);
      if (!global_ctx.ENV.CF_CAPTCHA_SECRETKEY) {
        throw new ActionError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Turnstile CAPTCHA key is not configured",
        });
      }
      const cfValidator = new TurnstileValidator(global_ctx.ENV.CF_CAPTCHA_SECRETKEY);
      const validatingResult = await cfValidator.validate(
        input.token,
        ctx.request.headers.get("CF-Connecting-IP") || undefined
      );
      if (!validatingResult.success) {
        throw new ActionError({
          code: "FORBIDDEN",
          message: "Turnstile validation failed",
        });
      }
      const res = await global_ctx.DB.insert(comments)
        .values({
          parent: input.parent_id || null,
          user_id: user.id,
          post_id: input.post_id,
          content: sanitizeHtml(input.content),
          created_at: Date.now(),
        })
        .returning();

      // Send email notifications only when enabled.
      if (ENABLE_EMAIL_NOTIFICATIONS) {
        try {
          const post = await global_ctx.DB.query.posts.findFirst({
            where: eq(posts.id, input.post_id),
          });

          if (post) {
            const resend = new Resend(global_ctx.ENV.RESEND_API_KEY);
            const postLink = `${SITE_URL}/blog/${post.path}`;
            const commentLink = `${postLink}#comment-${res[0].id}`;

            await resend.emails.send({
              from: global_ctx.ENV.RESEND_EMAIL_FROM,
              to: [global_ctx.ENV.RESEND_EMAIL_TO],
              subject: `New Comment on "${post.path}"`,
              html: buildCommentNotificationEmail({
                postTitle: post.path,
                postLink,
                commentContent: input.content,
                commentAuthor: user.nickname,
                commentLink,
              }),
            });

            if (input.parent_id) {
              const parentComment = await global_ctx.DB.query.comments.findFirst({
                where: eq(comments.id, input.parent_id),
                with: {
                  user: true,
                },
              });

              if (parentComment?.user?.email && parentComment.user.id !== user.id) {
                await resend.emails.send({
                  from: global_ctx.ENV.RESEND_EMAIL_FROM,
                  to: [parentComment.user.email],
                  subject: `New Reply to your comment on "${post.path}"`,
                  html: buildReplyNotificationEmail({
                    postTitle: post.path,
                    postLink,
                    parentCommentContent: parentComment.content,
                    replyContent: input.content,
                    replyAuthor: user.nickname,
                    replyLink: commentLink,
                  }),
                });
              }
            }
          }
        } catch (emailErr) {
          console.error("Failed to send email notification:", emailErr);
        }
      }

      return { ...res[0] };
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

const deleteComment = defineAction({
  input: z.object({
    comment_id: z.number().int().min(1),
  }),
  async handler(input, ctx) {
    try {
      ensureCommentsEnabled();
      const user = requireAuth(ctx);
      const comment = await global_ctx.DB.query.comments.findFirst({
        where: input.comment_id ? eq(comments.id, input.comment_id) : undefined,
      });
      if (!comment) {
        throw new ActionError({ code: "NOT_FOUND", message: "Comment not found" });
      }
      if (comment.user_id !== user.id && !user.is_admin) {
        throw new ActionError({ code: "FORBIDDEN", message: "No permission to delete" });
      }
      const deleted = await global_ctx.DB.delete(comments).where(eq(comments.id, input.comment_id)).returning();
      return { ...deleted[0] };
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

export const postHandlers = {
  getPostInteractiveData,
  getSummary,
  likePost,
  addComment,
  deleteComment,
};
