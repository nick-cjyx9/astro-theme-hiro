import sanitizeHtml from "sanitize-html";
import { SITE_TITLE } from "../../consts.ts";

export default function buildFriendAuditEmail(params: {
  title: string;
  link: string;
  description: string;
  avatar?: string | undefined | null;
  mail?: string | undefined | null;
}) {
  const sanitized = {
    title: sanitizeHtml(params.title),
    link: sanitizeHtml(params.link),
    description: sanitizeHtml(params.description),
    avatar: params.avatar ? sanitizeHtml(params.avatar) : undefined,
    mail: params.mail ? sanitizeHtml(params.mail) : undefined,
  };

  const { title, link, description, avatar, mail } = sanitized;

  const safeAvatar = avatar && avatar.trim().length > 0 ? avatar.trim() : "";
  const hasAvatar = Boolean(safeAvatar);

  const html = `
  <div style="background:#f6f8fb;padding:24px;font-family:ui-sans-serif, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple Color Emoji, Segoe UI Emoji;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
      <thead>
        <tr>
          <td style="padding:20px 24px;background:linear-gradient(90deg,#eff6ff,#eef2ff);border-bottom:1px solid #e5e7eb;">
            <h1 style="margin:0;font-size:18px;line-height:24px;color:#111827;">新的友链申请</h1>
            <p style="margin:6px 0 0 0;font-size:13px;color:#374151;">请审阅以下站点信息</p>
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding:20px 24px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;border-spacing:0 12px;">
              <tr>
                <td style="width:120px;color:#6b7280;font-size:13px;">站点标题</td>
                <td style="font-size:14px;color:#111827;font-weight:600;">${title}</td>
              </tr>
              <tr>
                <td style="width:120px;color:#6b7280;font-size:13px;">链接</td>
                <td style="font-size:14px;">
                  <a href="${link}" style="color:#2563eb;text-decoration:none;">${link}</a>
                </td>
              </tr>
              <tr>
                <td style="width:120px;color:#6b7280;font-size:13px;vertical-align:top;">描述</td>
                <td style="font-size:14px;color:#111827;line-height:1.6;">${description}</td>
              </tr>
              ${
                hasAvatar
                  ? `
              <tr>
                <td style="width:120px;color:#6b7280;font-size:13px;vertical-align:top;">头像</td>
                <td>
                  <img src="${safeAvatar}" alt="Avatar" style="max-width:96px;max-height:96px;border-radius:10px;border:1px solid #e5e7eb;" />
                </td>
              </tr>
              <tr>
                <td style="width:120px;color:#6b7280;font-size:13px;vertical-align:top;">头像链接</td>
                <td style="font-size:14px;color:#111827;">${safeAvatar}</td>
              </tr>
              `
                  : ""
              }
              ${
                mail
                  ? `
              <tr>
                <td style="width:120px;color:#6b7280;font-size:13px;">申请邮箱</td>
                <td style="font-size:14px;color:#111827;">${mail}</td>
              </tr>`
                  : ""
              }
            </table>

            <div style="margin-top:18px;">
              <a href="${link}" style="display:inline-block;background:#2563eb;color:#ffffff;padding:10px 14px;border-radius:10px;font-size:14px;text-decoration:none;">打开站点</a>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 24px;border-top:1px solid #e5e7eb;background:#fafafa;color:#6b7280;font-size:12px;">
            Friend-link request from ${SITE_TITLE}
          </td>
        </tr>
      </tbody>
    </table>
  </div>`;
  return html;
}

export function buildCommentNotificationEmail(params: {
  postTitle: string;
  postLink: string;
  commentContent: string;
  commentAuthor: string;
  commentLink: string;
}) {
  const sanitized = {
    postTitle: sanitizeHtml(params.postTitle),
    postLink: sanitizeHtml(params.postLink),
    commentContent: sanitizeHtml(params.commentContent),
    commentAuthor: sanitizeHtml(params.commentAuthor),
    commentLink: sanitizeHtml(params.commentLink),
  };

  const { postTitle, postLink, commentContent, commentAuthor, commentLink } = sanitized;

  const html = `
  <div style="background:#f6f8fb;padding:24px;font-family:ui-sans-serif, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple Color Emoji, Segoe UI Emoji;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
      <thead>
        <tr>
          <td style="padding:20px 24px;background:linear-gradient(90deg,#eff6ff,#eef2ff);border-bottom:1px solid #e5e7eb;">
            <h1 style="margin:0;font-size:18px;line-height:24px;color:#111827;">New Comment on "${postTitle}"</h1>
            <p style="margin:6px 0 0 0;font-size:13px;color:#374151;">You have a new comment from <strong>${commentAuthor}</strong></p>
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding:20px 24px;">
            <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin-bottom:20px;">
              <p style="margin:0;font-size:14px;color:#374151;line-height:1.6;">${commentContent}</p>
            </div>
            
            <div style="margin-top:18px;">
              <a href="${commentLink}" style="display:inline-block;background:#2563eb;color:#ffffff;padding:10px 14px;border-radius:10px;font-size:14px;text-decoration:none;">View Comment</a>
              <a href="${postLink}" style="display:inline-block;color:#4b5563;padding:10px 14px;font-size:14px;text-decoration:none;margin-left:8px;">View Post</a>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 24px;border-top:1px solid #e5e7eb;background:#fafafa;color:#6b7280;font-size:12px;">
            Notification from ${SITE_TITLE}
          </td>
        </tr>
      </tbody>
    </table>
  </div>`;
  return html;
}

export function buildReplyNotificationEmail(params: {
  postTitle: string;
  postLink: string;
  parentCommentContent: string;
  replyContent: string;
  replyAuthor: string;
  replyLink: string;
}) {
  const sanitized = {
    postTitle: sanitizeHtml(params.postTitle),
    postLink: sanitizeHtml(params.postLink),
    parentCommentContent: sanitizeHtml(params.parentCommentContent),
    replyContent: sanitizeHtml(params.replyContent),
    replyAuthor: sanitizeHtml(params.replyAuthor),
    replyLink: sanitizeHtml(params.replyLink),
  };

  const { postTitle, postLink, parentCommentContent, replyContent, replyAuthor, replyLink } = sanitized;

  const html = `
  <div style="background:#f6f8fb;padding:24px;font-family:ui-sans-serif, -apple-system, Segoe UI, Roboto, Helvetica, Arial, Apple Color Emoji, Segoe UI Emoji;">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
      <thead>
        <tr>
          <td style="padding:20px 24px;background:linear-gradient(90deg,#eff6ff,#eef2ff);border-bottom:1px solid #e5e7eb;">
            <h1 style="margin:0;font-size:18px;line-height:24px;color:#111827;">New Reply on "${postTitle}"</h1>
            <p style="margin:6px 0 0 0;font-size:13px;color:#374151;"><strong>${replyAuthor}</strong> replied to your comment</p>
          </td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="padding:20px 24px;">
            <div style="margin-bottom:16px;">
               <p style="margin:0 0 8px 0;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;font-weight:600;">Your Comment</p>
               <div style="border-left:3px solid #d1d5db;padding-left:12px;color:#6b7280;font-style:italic;font-size:14px;">
                 ${parentCommentContent}
               </div>
            </div>

            <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:8px;padding:16px;margin-bottom:20px;">
              <p style="margin:0 0 8px 0;font-size:12px;color:#6b7280;text-transform:uppercase;letter-spacing:0.05em;font-weight:600;">New Reply</p>
              <p style="margin:0;font-size:14px;color:#374151;line-height:1.6;">${replyContent}</p>
            </div>
            
            <div style="margin-top:18px;">
              <a href="${replyLink}" style="display:inline-block;background:#2563eb;color:#ffffff;padding:10px 14px;border-radius:10px;font-size:14px;text-decoration:none;">View Reply</a>
              <a href="${postLink}" style="display:inline-block;color:#4b5563;padding:10px 14px;font-size:14px;text-decoration:none;margin-left:8px;">View Post</a>
            </div>
          </td>
        </tr>
        <tr>
          <td style="padding:14px 24px;border-top:1px solid #e5e7eb;background:#fafafa;color:#6b7280;font-size:12px;">
            Notification from ${SITE_TITLE}
          </td>
        </tr>
      </tbody>
    </table>
  </div>`;
  return html;
}
