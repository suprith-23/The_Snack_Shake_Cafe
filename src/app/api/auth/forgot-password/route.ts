import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { UserModel } from "@/models/User";
import { PasswordResetTokenModel } from "@/models/PasswordResetToken";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    await connectDb();
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await UserModel.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      // For security, don't reveal if user doesn't exist.
      return NextResponse.json({ ok: true });
    }

    // Invalidate any previous un-used tokens for this user.
    await PasswordResetTokenModel.updateMany(
      { userId: user._id, usedAt: null },
      { $set: { usedAt: new Date() } },
    );

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + 1000 * 60 * 30); // 30 minutes

    await PasswordResetTokenModel.create({
      userId: user._id,
      tokenHash,
      expiresAt,
    });

    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    const resetUrl = `${baseUrl}/auth/reset-password?token=${encodeURIComponent(rawToken)}`;
    const subject = "Reset your Snack Shakes Cafe password";
    const htmlBody = `
      <div style="font-family: sans-serif; max-width: 560px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
        <h2 style="color: #ff6600; text-align: center; margin: 0 0 16px;">The Snack Shakes Cafe</h2>
        <p style="margin: 0 0 12px;">Hi ${user.name || "there"},</p>
        <p style="margin: 0 0 16px;">We received a request to reset your account password. Click the button below to continue:</p>
        <p style="text-align: center; margin: 24px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: #ff6600; color: #fff; text-decoration: none; padding: 12px 18px; border-radius: 8px; font-weight: bold;">Reset Password</a>
        </p>
        <p style="font-size: 13px; color: #555; margin: 0 0 8px;">This link expires in 30 minutes and can be used only once.</p>
        <p style="font-size: 13px; color: #555; margin: 0;">If you did not request this, you can safely ignore this email.</p>
      </div>
    `;

    const gmailUser = process.env.GMAIL_USER;
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
    if (gmailUser && gmailAppPassword) {
      const authModule = await import("nodemailer");
      const nodemailer = authModule.default || authModule;
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: { user: gmailUser, pass: gmailAppPassword },
      });
      await transporter.sendMail({
        from: `"The Snack Shakes Cafe" <${gmailUser}>`,
        to: user.email,
        subject,
        html: htmlBody,
      });
      return NextResponse.json({ ok: true });
    }

    const brevoKey = process.env.BREVO_API_KEY;
    if (brevoKey && brevoKey.startsWith("xkeysib")) {
      await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: "The Snack Shakes Cafe",
            email: process.env.BREVO_SENDER_EMAIL || "noreply@snackshakes.com",
          },
          to: [{ email: user.email }],
          subject,
          htmlContent: htmlBody,
        }),
      });
      return NextResponse.json({ ok: true });
    }

    console.log(`[AUTH] Password reset link for ${user.email}: ${resetUrl}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Forgot Password error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}
