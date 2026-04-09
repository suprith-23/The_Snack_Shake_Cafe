import Razorpay from "razorpay";
import crypto from "crypto";
import { z } from "zod";

const schema = z.object({
  RAZORPAY_KEY_ID: z.string().min(1),
  RAZORPAY_KEY_SECRET: z.string().min(1),
});

function getRazorpayEnv() {
  const parsed = schema.safeParse({
    RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  });
  if (!parsed.success) {
    throw new Error("Missing Razorpay env vars: RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET");
  }
  return parsed.data;
}

export function getRazorpay() {
  const env = getRazorpayEnv();
  return {
    keyId: env.RAZORPAY_KEY_ID,
    client: new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    }),
    secret: env.RAZORPAY_KEY_SECRET,
  };
}

export function verifyRazorpaySignature(params: {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
  secret: string;
}) {
  const body = `${params.razorpay_order_id}|${params.razorpay_payment_id}`;
  const expected = crypto.createHmac("sha256", params.secret).update(body).digest("hex");
  return expected === params.razorpay_signature;
}

