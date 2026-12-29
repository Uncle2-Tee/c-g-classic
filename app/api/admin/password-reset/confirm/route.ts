import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { prisma } from "@/src/lib/db";
import { hashPasswordResetToken } from "@/src/lib/password-reset";

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: { token?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid password reset request." }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!/^[a-f0-9]{64}$/.test(token)) {
    return NextResponse.json({ error: "This reset link is invalid or has expired. Request a new one." }, { status: 400 });
  }
  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    return NextResponse.json({ error: "Use a password of at least 12 characters and no more than 72 bytes." }, { status: 400 });
  }

  try {
    const tokenHash = hashPasswordResetToken(token);
    const now = new Date();
    const resetToken = await prisma.adminPasswordResetToken.findUnique({
      where: { tokenHash },
      select: { id: true, adminUserId: true, expiresAt: true },
    });
    if (!resetToken || resetToken.expiresAt <= now) {
      return NextResponse.json({ error: "This reset link is invalid or has expired. Request a new one." }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const updated = await prisma.$transaction(async (transaction) => {
      const claimed = await transaction.adminPasswordResetToken.deleteMany({
        where: { id: resetToken.id, tokenHash, expiresAt: { gt: now } },
      });
      if (claimed.count !== 1) return false;

      await transaction.adminUser.update({
        where: { id: resetToken.adminUserId },
        data: { password: passwordHash },
      });
      await transaction.adminPasswordResetToken.deleteMany({ where: { adminUserId: resetToken.adminUserId } });
      return true;
    });

    if (!updated) {
      return NextResponse.json({ error: "This reset link is invalid or has expired. Request a new one." }, { status: 400 });
    }
    return NextResponse.json({ message: "Your password has been reset. You can now sign in." });
  } catch (error) {
    console.error("Could not reset the admin password.", error);
    return NextResponse.json({ error: "Could not reset your password right now. Please try again." }, { status: 500 });
  }
}
