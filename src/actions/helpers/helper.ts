import { type ActionAPIContext, ActionError } from "astro:actions";
import jsonwebtoken, { type SignOptions, type VerifyOptions } from "jsonwebtoken";
import { TOKEN_COOKIE_NAME } from "../../consts.ts";
import type { User } from "../../types/schema";
import { getDB, getEnv } from "../../utils/di";

export const global_ctx = {
  get DB() {
    return getDB();
  },
  get ENV() {
    return getEnv();
  },
};

export const jwt_verify_options = { algorithms: ["HS256"] } as VerifyOptions;

export const jwt_sign_options = { algorithm: "HS256", expiresIn: "7d" } as SignOptions;

export const unhandledError = (error: unknown) => {
  return new ActionError({
    code: "INTERNAL_SERVER_ERROR",
    message: error instanceof Error ? error.message : "Unknown error occurred",
    // TODO: the error message here might leak some sensitive info, consider logging it instead
  });
};

export function requireAuth(ctx: ActionAPIContext) {
  // Parse user from jwt token.
  try {
    const user_token = ctx.cookies.get(TOKEN_COOKIE_NAME);
    if (!user_token) {
      throw new ActionError({
        message: "No token provided",
        code: "UNAUTHORIZED",
      });
    }
    const user = jsonwebtoken.verify(
      user_token.value,
      ctx.locals.runtime.env.JWT_KEY || global_ctx.ENV.JWT_KEY,
      jwt_verify_options
    ) as User;
    return user;
  } catch (err: unknown) {
    if (err instanceof ActionError) throw err;
    if (err instanceof jsonwebtoken.JsonWebTokenError)
      throw new ActionError({
        message: err.message,
        code: "UNAUTHORIZED",
      });
    else throw unhandledError(err);
  }
}
