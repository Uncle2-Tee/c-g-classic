import { createHash, randomBytes } from "crypto";

export const ADMIN_RECOVERY_EMAIL = "cngclassics1@gmail.com";
export const PASSWORD_RESET_LIFETIME_MS = 30 * 60 * 1000;
export const PASSWORD_RESET_COOLDOWN_MS = 60 * 1000;

export function hashPasswordResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createPasswordResetToken() {
  return randomBytes(32).toString("hex");
}

export async function sendPasswordResetEmail(resetUrl: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) throw new Error("Password reset email delivery is not configured.");

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [ADMIN_RECOVERY_EMAIL],
      subject: "Reset your C&G Classic admin password",
      text: `A password reset was requested for the C&G Classic admin account. Use this link within 30 minutes to choose a new password:\n\n${resetUrl}\n\nIf you did not request this, you can ignore this email.`,
      html: `<p>A password reset was requested for the C&amp;G Classic admin account.</p><p><a href="${resetUrl}">Choose a new password</a></p><p>This link expires in 30 minutes. If you did not request this, you can ignore this email.</p>`,
    }),
    cache: "no-store",
  });

  if (!response.ok) throw new Error("The password reset email provider rejected the request.");
}
