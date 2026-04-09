import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { getRazorpay } from "@/lib/payments/razorpay";

export const runtime = "nodejs";

export async function POST(req: Request) {
  await connectDb();
  const body = (await req.json()) as { orderId?: string };
  if (!body?.orderId) {
    return NextResponse.json({ error: "Missing orderId" }, { status: 400 });
  }

  const order = await OrderModel.findById(body.orderId);
  if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
  if (order.payment?.status === "paid") {
    return NextResponse.json({ error: "Order already paid" }, { status: 409 });
  }

  const amountPaise = Math.round((order.totals?.total ?? 0) * 100);
  if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
    return NextResponse.json({ error: "Invalid amount" }, { status: 400 });
  }

  const { client, keyId } = getRazorpay();
  const rpOrder = await client.orders.create({
    amount: amountPaise,
    currency: "INR",
    receipt: `ssc_${order._id.toString()}`,
    notes: {
      appOrderId: order._id.toString(),
      orderType: order.orderType,
    },
  });

  order.payment = {
    method: "RAZORPAY",
    status: "unpaid",
    provider: "razorpay",
    providerOrderId: rpOrder.id,
    providerPaymentId: "",
  };
  await order.save();

  return NextResponse.json({
    keyId,
    razorpayOrderId: rpOrder.id,
    amount: rpOrder.amount,
    currency: rpOrder.currency,
  });
}

