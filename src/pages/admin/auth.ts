import type { APIRoute } from "astro";
import { ENABLE_ADMIN_CMS } from "../../consts.ts";
import { getEnv } from "../../utils/di";

export const prerender = !ENABLE_ADMIN_CMS;

export const GET: APIRoute = async ({ request, cookies }) => {
  if (!ENABLE_ADMIN_CMS) {
    return new Response("Not Found", { status: 404 });
  }
  const env = getEnv();
  const client_id = env.GITHUB_CLIENT_ID;
  try {
    const url = new URL(request.url);
    const state = crypto.getRandomValues(new Uint8Array(12)).join("");

    cookies.set("oauth_state", state, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      maxAge: 60 * 10,
    });

    const redirectUrl = new URL("https://github.com/login/oauth/authorize");
    redirectUrl.searchParams.set("client_id", client_id);
    redirectUrl.searchParams.set("redirect_uri", `${url.origin}/admin/callback`);
    redirectUrl.searchParams.set("state", state);
    redirectUrl.searchParams.set("scope", "repo user");
    return new Response(null, {
      status: 302,
      headers: new Headers({
        Location: redirectUrl.href,
      }),
    });
  } catch (error: unknown) {
    console.error(error);
    return new Response((error as Error).message, {
      status: 500,
    });
  }
};
