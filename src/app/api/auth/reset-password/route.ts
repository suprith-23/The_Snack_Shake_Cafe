import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { PasswordResetTokenModel } from "@/models/PasswordResetToken";
import { UserModel } from "@/models/User";
import bcrypt from "bcryptjs";
import crypto from "crypto";

function getPasswordPolicyError(password: string) {
  if (password.length < 8) return "Password must be at least 8 characters";
  if (password.length > 128) return "Password is too long";
  if (!/[a-z]/.test(password)) return "Password must include a lowercase letter";
  if (!/[A-Z]/.test(password)) return "Password must include an uppercase letter";
  if (!/[0-9]/.test(password)) return "Password must include a number";
  if (!/[^A-Za-z0-9]/.test(password)) return "Password must include a special character";
  return "";
}

export async function POST(req: Request) {
  try {
    await connectDb();
    const body = (await req.json()) as {
      token?: string;
      password?: string;
      confirmPassword?: string;
    };

    const token = body.token?.trim() || "";
    const password = body.password || "";
    const confirmPassword = body.confirmPassword || "";

    if (!token || !password || !confirmPassword) {
      return NextResponse.json({ error: "Token and password are required" }, { status: 400 });
    }
    if (password !== confirmPassword) {
      return NextResponse.json({ error: "Passwords do not match" }, { status: 400 });
    }
    const passwordPolicyError = getPasswordPolicyError(password);
    if (passwordPolicyError) {
      return NextResponse.json({ error: passwordPolicyError }, { status: 400 });
    }

    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const resetDoc = await PasswordResetTokenModel.findOne({
      tokenHash,
      usedAt: null,
      expiresAt: { $gt: new Date() },
    });

    if (!resetDoc) {
      return NextResponse.json({ error: "Reset link is invalid or expired" }, { status: 400 });
    }

    const user = await UserModel.findById(resetDoc.userId);
    if (!user || !user.active) {
      return NextResponse.json({ error: "User account is unavailable" }, { status: 404 });
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    await user.save();

    // Make token one-time use and invalidate all remaining active tokens.
    await PasswordResetTokenModel.updateMany(
      { userId: user._id, usedAt: null },
      { $set: { usedAt: new Date() } },
    );

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Reset Password error:", error);
    return NextResponse.json({ error: "Failed to reset password" }, { status: 500 });
  }
}
