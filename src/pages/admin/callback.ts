import type { APIRoute } from "astro";
import ky from "ky";
import { ENABLE_ADMIN_CMS } from "../../consts.ts";
import { getEnv } from "../../utils/di";

export const prerender = !ENABLE_ADMIN_CMS;

function renderBody(status: string, content: string) {
  const html = `
    <script>
      const receiveMessage = (message) => {
        window.opener.postMessage(
          'authorization:github:${status}:${content}',
          message.origin
        );
        window.removeEventListener("message", receiveMessage, false);
      }
      window.addEventListener("message", receiveMessage, false);
      window.opener.postMessage("authorizing:github", "*");
    </script>
    `;
  return new Blob([html]);
}

export const GET: APIRoute = async ({ request, cookies }) => {
  if (!ENABLE_ADMIN_CMS) {
    return new Response("Not Found", { status: 404 });
  }
  const env = getEnv();
  const client_id = env.GITHUB_CLIENT_ID;
  const client_secret = env.GITHUB_CLIENT_SECRET;
  try {
    const url = new URL(request.url);
    const server_state = url.searchParams.get("state");
    const client_state = cookies.get("oauth_state")?.value;
    if (server_state !== client_state) {
      return new Response(renderBody("error", "state does not exist or does not match!"), {
        headers: {
          "content-type": "text/html;charset=UTF-8",
        },
        status: 401,
      });
    }
    const code = url.searchParams.get("code");
    const response = await ky.post("https://github.com/login/oauth/access_token", {
      headers: {
        "content-type": "application/json",
        accept: "application/json",
      },
      json: { client_id, client_secret, code },
    });
    const result: {
      access_token?: string;
      error?: string;
    } = await response.json();
    if (result.error) {
      console.error(result.error);
      return new Response(renderBody("error", result.error), {
        headers: {
          "content-type": "text/html;charset=UTF-8",
        },
        status: 401,
      });
    }
    const token = result.access_token;
    const responseBody = renderBody("success", `{"token":"${token}"}`);
    return new Response(responseBody, {
      headers: {
        "content-type": "text/html;charset=UTF-8",
      },
      status: 200,
    });
  } catch (error: unknown) {
    return new Response((error as Error).message, {
      headers: {
        "content-type": "text/html;charset=UTF-8",
      },
      status: 500,
    });
  }
};
