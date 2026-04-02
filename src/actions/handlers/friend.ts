import { ActionError, defineAction } from "astro:actions";
import { z } from "astro:schema";
import { Resend } from "resend";
import { ENABLE_EMAIL_NOTIFICATIONS, ENABLE_FRIEND_LINK_FORM } from "../../consts.ts";
import { getEnv } from "../../utils/di";
import buildFriendAuditEmail from "../helpers/EmailBuilder";

// Friends
const sendFriendForm = defineAction({
  accept: "form",
  input: z.object({
    title: z.string().min(1).max(50),
    link: z.string().url(),
    description: z.string().max(100),
    avatar: z.string().url().optional(),
    mail: z.string().email().optional(),
  }),
  handler: async (input) => {
    if (!ENABLE_FRIEND_LINK_FORM) {
      throw new ActionError({
        message: "Friend link form is disabled by site configuration.",
        code: "FORBIDDEN",
      });
    }
    if (!ENABLE_EMAIL_NOTIFICATIONS) {
      throw new ActionError({
        message: "Email notifications are disabled by site configuration.",
        code: "FORBIDDEN",
      });
    }
    const ENV = getEnv();
    const { title, link, description, avatar, mail } = input;
    const resend = new Resend(ENV.RESEND_API_KEY);
    try {
      const payload = {
        from: ENV.RESEND_EMAIL_FROM,
        to: [ENV.RESEND_EMAIL_TO],
        subject: `${title} - New Friend Link Request`,
        html: buildFriendAuditEmail({
          title,
          link,
          description,
          avatar,
          mail,
        }),
      };
      const result = await resend.emails.send(payload);
      if (result.error) {
        throw new ActionError({
          message: "Failed to send friend link request email.",
          code: "SERVICE_UNAVAILABLE",
        });
      } else if (result.data.id) {
        return { success: true as const };
      } else {
        throw new Error("Unexpected response!");
      }
    } catch (err: unknown) {
      if (err instanceof ActionError) throw err;
      console.error("Error sending friend link request email:", err);
      throw new ActionError({
        message: err instanceof Error ? err.message : "Unknown reason occurred when sending friend link request email.",
        code: "INTERNAL_SERVER_ERROR",
      });
    }
  },
});

export const firendsHandlers = {
  sendFriendForm,
};
