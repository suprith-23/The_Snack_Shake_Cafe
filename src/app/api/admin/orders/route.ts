import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { requireApiRole } from "@/lib/server/adminAuth";

export async function GET(req: Request) {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const filter: Record<string, unknown> = {
    "payment.status": "paid"
  };
  if (status && status !== "All") filter.status = status;

  const orders = await OrderModel.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  return NextResponse.json({ orders });
}

