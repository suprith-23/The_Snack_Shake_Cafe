import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { getRazorpay, verifyRazorpaySignature } from "@/lib/payments/razorpay";
import { awardPointsFromOrder } from "@/lib/loyalty";

export const runtime = "nodejs";

export async function POST(req: Request) {
  await connectDb();
  const body = (await req.json()) as {
    orderId?: string;
    razorpay_order_id?: string;
    razorpay_payment_id?: string;
    razorpay_signature?: string;
  };

  if (
    !body?.orderId ||
    !body.razorpay_order_id ||
    !body.razorpay_payment_id ||
    !body.razorpay_signature
  ) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const order = await OrderModel.findById(body.orderId);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

  const { secret } = getRazorpay();
  const ok = verifyRazorpaySignature({
    razorpay_order_id: body.razorpay_order_id,
    razorpay_payment_id: body.razorpay_payment_id,
    razorpay_signature: body.razorpay_signature,
    secret,
  });

  if (!ok) {
    order.payment = {
      method: "RAZORPAY",
      provider: "razorpay",
      status: "failed",
      providerOrderId: body.razorpay_order_id,
      providerPaymentId: body.razorpay_payment_id,
    };
    await order.save();
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  order.payment = {
    method: "RAZORPAY",
    provider: "razorpay",
    status: "paid",
    providerOrderId: body.razorpay_order_id,
    providerPaymentId: body.razorpay_payment_id,
  };
  await order.save();
  await awardPointsFromOrder({
    phone: order.customer?.phone,
    customerName: order.customer?.name,
    total: Number(order.totals?.total ?? 0),
    orderId: order._id.toString(),
  });

  return NextResponse.json({ ok: true });
}

