import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { CustomerModel } from "@/models/Customer";
import { OtpModel } from "@/models/Otp";

export async function POST(req: Request) {
  try {
    await connectDb();
    const { email } = await req.json();
    
    // Simple email regex validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }

    // Generate a 6-digit OTP
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // Store in DB securely (overwriting any previous OTP for this email)
    await OtpModel.deleteMany({ email: email.toLowerCase().trim() });
    await OtpModel.create({ email: email.toLowerCase().trim(), code: generatedOtp });

    const gmailUser = process.env.GMAIL_USER;
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;

    if (gmailUser && gmailAppPassword) {
      console.log(`[AUTH] Attempting to send OTP email to ${email} via Gmail...`);
      const authModule = await import("nodemailer");
      const nodemailer = authModule.default || authModule;
      
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: gmailUser,
          pass: gmailAppPassword,
        },
      });

      await transporter.sendMail({
        from: `"The Snack Shakes Cafe" <${gmailUser}>`,
        to: email,
        subject: `${generatedOtp} is your verification code`,
        html: `
          <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #ff6600; text-align: center;">The Snack Shakes Cafe</h2>
            <p>Welcome! Use the following code to verify your account and claim your delicious rewards:</p>
            <div style="background: #f7f7f7; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #333; border-radius: 8px;">
              ${generatedOtp}
            </div>
            <p style="color: #666; font-size: 12px; text-align: center; margin-top: 20px;">
              This code will expire in 5 minutes. If you didn't request this, please ignore this email.
            </p>
          </div>
        `,
      });

      return NextResponse.json({ ok: true, message: "Verification code sent to " + email });
    }

    // Try Brevo as fallback
    const brevoKey = process.env.BREVO_API_KEY;
    if (brevoKey && brevoKey.startsWith("xkeysib")) {
      console.log(`[AUTH] Attempting to send OTP email to ${email} via Brevo...`);
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          "api-key": brevoKey,
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          sender: { name: "The Snack Shakes Cafe", email: process.env.BREVO_SENDER_EMAIL || "noreply@snackshakes.com" },
          to: [{ email: email.toLowerCase().trim() }],
          subject: `${generatedOtp} is your verification code`,
          htmlContent: `
            <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
              <h2 style="color: #ff6600; text-align: center;">The Snack Shakes Cafe</h2>
              <p>Welcome! Use the following code to verify your account and claim your delicious rewards:</p>
              <div style="background: #f7f7f7; padding: 20px; text-align: center; font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #333; border-radius: 8px;">
                ${generatedOtp}
              </div>
              <p style="color: #666; font-size: 12px; text-align: center; margin-top: 20px;">
                This code will expire in 5 minutes. If you didn't request this, please ignore this email.
              </p>
            </div>
          `
        })
      });

      const result = await response.json();
      if (!response.ok) {
        console.error("[BREVO ERROR DETAILS]", JSON.stringify(result, null, 2));
        return NextResponse.json({ 
          error: "Email service failed. This usually means the 'Sender Email' is not verified.",
          details: result.message
        }, { status: 500 });
      }

      return NextResponse.json({ ok: true, message: "Verification code sent to " + email });
    }

    // Fallback if no API Key or invalid key provided
    console.log(`[DEV MODE] OTP for ${email}: ${generatedOtp}`);
    return NextResponse.json({ 
      ok: true, 
      message: "Development Mode: Code logged to server console", 
      devOtp: generatedOtp 
    });

  } catch (error) {
    console.error("Critical Send OTP error:", error);
    return NextResponse.json({ error: "Server error while processing request" }, { status: 500 });
  }
}
