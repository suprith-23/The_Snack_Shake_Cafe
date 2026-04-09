import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { UserModel } from "@/models/User";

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

    // In a real application, you would:
    // 1. Generate a temporary reset token.
    // 2. Save it to the user record with an expiry.
    // 3. Send an email via Brevo with a reset link.
    
    console.log(`[MOCK AUTH] Password reset requested for ${user.email} (${user.name})`);
    
    // For now, we simulate a successful request.
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Forgot Password error:", error);
    return NextResponse.json({ error: "Failed to process request" }, { status: 500 });
  }
}
