import { ActionError, defineAction } from "astro:actions";
import { z } from "astro:schema";
import type { AstroCookieSetOptions } from "astro";
import CryptoJS from "crypto-js";
import { eq, or } from "drizzle-orm";
import jsonwebtoken from "jsonwebtoken";
import sanitizeHtml from "sanitize-html";
import { TOKEN_COOKIE_NAME } from "../../consts.ts";
import { users } from "../../db/schema";
import type { User } from "../../types/schema";
import { global_ctx, jwt_sign_options, requireAuth, unhandledError } from "../helpers/helper";

const cookiesConfig = {
  path: "/",
  httpOnly: true,
  sameSite: "lax",
  secure: true,
  // expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
} as AstroCookieSetOptions;

const whoami = defineAction({
  handler: async (_input, ctx) => {
    try {
      const user = requireAuth(ctx);
      return { user };
    } catch {
      return { user: null };
    }
  },
});

const logoutUser = defineAction({
  async handler(_input, ctx) {
    try {
      ctx.cookies.set(TOKEN_COOKIE_NAME, "", {
        ...cookiesConfig,
        expires: new Date(0),
      });
      return { success: true as const };
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

const loginUser = defineAction({
  accept: "form",
  input: z.object({
    email: z.string().email(),
    password: z.string().min(6).max(100).optional(),
  }),
  handler: async (input, ctx) => {
    try {
      const existingUser = (await global_ctx.DB.query.users.findFirst({
        where: eq(users.email, input.email),
      })) as User;
      if (existingUser) {
        // 管理员登录需要密码
        if (existingUser.is_admin) {
          if (!input.password) {
            throw new ActionError({
              message: "Admin password required",
              code: "UNAUTHORIZED",
            });
          }
          if (CryptoJS.SHA256(input.password).toString() !== existingUser.password) {
            throw new ActionError({
              message: "Incorrect password",
              code: "UNAUTHORIZED",
            });
          }
        }
        const safeUser = { ...existingUser, password: undefined };
        const token = jsonwebtoken.sign(safeUser, global_ctx.ENV.JWT_KEY, jwt_sign_options);
        ctx.cookies.set(TOKEN_COOKIE_NAME, token, cookiesConfig);
        return { ...safeUser };
      } else {
        throw new ActionError({
          message: "User not found",
          code: "NOT_FOUND",
        });
      }
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

const registerUser = defineAction({
  accept: "form",
  input: z.object({
    nickname: z.string().min(2).max(100),
    email: z.string().email().max(100),
    website: z.string().url().max(200).optional(),
  }),
  async handler(input, ctx) {
    try {
      const existingUser = await global_ctx.DB.query.users.findFirst({
        where: or(eq(users.email, input.email), eq(users.nickname, input.nickname)),
      });
      if (existingUser) {
        throw new ActionError({
          message: "This email or nickname is already registered",
          code: "CONFLICT",
        });
      }
      const newUser = await global_ctx.DB.insert(users)
        .values({
          email: input.email,
          nickname: sanitizeHtml(input.nickname),
          website: input.website ?? "",
        })
        .returning();
      const safeUser = { ...newUser[0], password: undefined };
      const token = jsonwebtoken.sign(safeUser, global_ctx.ENV.JWT_KEY, jwt_sign_options);
      ctx.cookies.set(TOKEN_COOKIE_NAME, token, cookiesConfig);
      return { ...safeUser };
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

// Admin
const adminGetAllPosts = defineAction({
  async handler(_input, ctx) {
    try {
      const user = requireAuth(ctx);
      if (user.is_admin) {
        const posts = await global_ctx.DB.query.posts.findMany({
          with: {
            comments: true,
          },
        });
        return { success: true as const, posts };
      } else {
        throw new ActionError({
          code: "UNAUTHORIZED",
          message: "Not logged in or you are not an admin!",
        });
      }
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

// User Settings
const deleteUser = defineAction({
  input: z.object({
    user_id: z.number().int().min(1),
  }),
  async handler(input, ctx) {
    try {
      const user = requireAuth(ctx);
      if (user.is_admin || user.id === input.user_id) {
        const deleted = await global_ctx.DB.delete(users).where(eq(users.id, input.user_id));
        return { ...deleted };
      } else {
        throw new ActionError({
          code: "FORBIDDEN",
          message: "No permission to delete user",
        });
      }
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

const changeNickName = defineAction({
  // Keep permission checks centralized for nickname updates.
  input: z.object({
    user_id: z.number().int().min(1),
    new_nick_name: z.string().min(2).max(100),
  }),
  async handler(input, ctx) {
    try {
      const user = requireAuth(ctx);
      if (user.is_admin || user.id === input.user_id) {
        const res = await global_ctx.DB.update(users)
          .set({ nickname: sanitizeHtml(input.new_nick_name) })
          .where(eq(users.id, input.user_id))
          .returning();
        return { ...res[0] };
      } else {
        throw new ActionError({
          code: "FORBIDDEN",
          message: "No permission to change nickname",
        });
      }
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      throw unhandledError(err);
    }
  },
});

export const userHandlers = {
  logoutUser,
  whoami,
  loginUser,
  registerUser,
  adminGetAllPosts,
  deleteUser,
  changeNickName,
};
