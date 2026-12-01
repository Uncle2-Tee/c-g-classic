import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { getServerSession } from "next-auth";
import bcrypt from "bcrypt";
import { authOptions } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";

export async function PATCH(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== "admin") {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  const origin = request.headers.get("origin");
  let requestOrigin: string;
  try {
    requestOrigin = origin ? new URL(origin).origin : "";
  } catch {
    requestOrigin = "";
  }
  if (!requestOrigin || requestOrigin !== request.nextUrl.origin) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  let body: {
    currentPassword?: unknown;
    email?: unknown;
    newPassword?: unknown;
    confirmPassword?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid account update request." }, { status: 400 });
  }

  const currentPassword = body.currentPassword;
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const newPassword = body.newPassword;
  const confirmPassword = body.confirmPassword;

  if (typeof currentPassword !== "string" || !currentPassword) {
    return NextResponse.json({ error: "Enter your current password to confirm changes." }, { status: 400 });
  }
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (
    typeof newPassword !== "string" ||
    typeof confirmPassword !== "string" ||
    newPassword !== confirmPassword
  ) {
    return NextResponse.json({ error: "The new passwords do not match." }, { status: 400 });
  }
  if (newPassword && (newPassword.length < 12 || Buffer.byteLength(newPassword, "utf8") > 72)) {
    return NextResponse.json({ error: "Use a new password of at least 12 characters and no more than 72 bytes." }, { status: 400 });
  }

  try {
    const admin = await prisma.adminUser.findUnique({
      where: { id: session.user.id },
      select: { id: true, email: true, password: true, role: true },
    });
    if (!admin || admin.role !== "admin" || !(await bcrypt.compare(currentPassword, admin.password))) {
      return NextResponse.json({ error: "Your current password is incorrect." }, { status: 403 });
    }

    const passwordChanged = newPassword.length > 0;
    if (email === admin.email && !passwordChanged) {
      return NextResponse.json({ error: "Enter a new email address or password." }, { status: 400 });
    }

    const updated = await prisma.adminUser.update({
      where: { id: admin.id },
      data: {
        email,
        ...(passwordChanged ? { password: await bcrypt.hash(newPassword, 12) } : {}),
      },
      select: { email: true },
    });

    return NextResponse.json({ email: updated.email });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ error: "That email is already used by an account." }, { status: 409 });
    }
    console.error("Could not update the administrator account.", error);
    return NextResponse.json({ error: "Could not update your account. Please try again." }, { status: 500 });
  }
}
