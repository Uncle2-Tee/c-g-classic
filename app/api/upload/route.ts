import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import cloudinary from "@/src/lib/cloudinary";
import { authOptions } from "@/src/lib/auth";

export const runtime = "nodejs";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxFileSize = 10 * 1024 * 1024;
const uploadFolder = "cg-classic/products";

async function requireAdmin() {
  const session = await getServerSession(authOptions);
  return session?.user?.role === "admin";
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return NextResponse.json({ error: "Cloudinary settings are not configured yet." }, { status: 503 });
  }

  let body: { mimeType?: string; size?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  if (!body.mimeType || !allowedTypes.has(body.mimeType)) {
    return NextResponse.json({ error: "Choose a JPG, PNG, or WebP image." }, { status: 415 });
  }
  if (typeof body.size !== "number" || body.size < 1 || body.size > maxFileSize) {
    return NextResponse.json({ error: "Images must be smaller than 10 MB." }, { status: 413 });
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign = { folder: uploadFolder, timestamp };
  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET,
  );

  return NextResponse.json({
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    timestamp,
    folder: uploadFolder,
    signature,
  });
}

export async function DELETE(request: NextRequest) {
  if (!(await requireAdmin())) {
    return NextResponse.json({ error: "Admin sign-in required." }, { status: 401 });
  }

  let body: { publicId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid delete request." }, { status: 400 });
  }

  if (!body.publicId || !body.publicId.startsWith(`${uploadFolder}/`)) {
    return NextResponse.json({ error: "Invalid image identifier." }, { status: 400 });
  }

  try {
    await cloudinary.uploader.destroy(body.publicId, { resource_type: "image" });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Could not delete the Cloudinary image.", error);
    return NextResponse.json({ error: "Could not delete this image." }, { status: 502 });
  }
}
