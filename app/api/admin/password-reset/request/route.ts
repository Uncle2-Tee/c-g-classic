import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/src/lib/db";
import {
  createPasswordResetToken,
  hashPasswordResetToken,
  PASSWORD_RESET_COOLDOWN_MS,
  PASSWORD_RESET_LIFETIME_MS,
  sendPasswordResetEmail,
} from "@/src/lib/password-reset";

const genericResponse = {
  message: "If an admin account is configured, a password reset link will be sent to the recovery email.",
};

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL || !process.env.NEXTAUTH_URL) {
    return NextResponse.json(
      { error: "Password recovery email is not configured yet. Please contact the site administrator." },
      { status: 503 },
    );
  }

  try {
    const admin = await prisma.adminUser.findFirst({
      where: { role: "admin" },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    });
    if (!admin) return NextResponse.json(genericResponse);

    const now = new Date();
    const recentRequest = await prisma.adminPasswordResetToken.findFirst({
      where: {
        adminUserId: admin.id,
        createdAt: { gte: new Date(now.getTime() - PASSWORD_RESET_COOLDOWN_MS) },
      },
      select: { id: true },
    });
    if (recentRequest) return NextResponse.json(genericResponse);

    await prisma.adminPasswordResetToken.deleteMany({ where: { adminUserId: admin.id } });

    const token = createPasswordResetToken();
    const resetToken = await prisma.adminPasswordResetToken.create({
      data: {
        adminUserId: admin.id,
        tokenHash: hashPasswordResetToken(token),
        expiresAt: new Date(now.getTime() + PASSWORD_RESET_LIFETIME_MS),
      },
      select: { id: true },
    });

    const resetUrl = new URL("/admin/reset-password", process.env.NEXTAUTH_URL);
    resetUrl.searchParams.set("token", token);

    try {
      await sendPasswordResetEmail(resetUrl.toString());
    } catch (error) {
      await prisma.adminPasswordResetToken.delete({ where: { id: resetToken.id } });
      console.error("Could not send the admin password reset email.", error);
      return NextResponse.json(
        { error: "Could not send the reset email right now. Please try again later." },
        { status: 502 },
      );
    }

    return NextResponse.json(genericResponse);
  } catch (error) {
    console.error("Could not create an admin password reset request.", error);
    return NextResponse.json({ error: "Password recovery is temporarily unavailable." }, { status: 500 });
  }
}
