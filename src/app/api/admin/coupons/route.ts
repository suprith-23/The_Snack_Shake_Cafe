import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { CouponModel } from "@/models/Coupon";
import { requireApiRole } from "@/lib/server/adminAuth";

export async function GET() {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();
  const coupons = await CouponModel.find({}).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ coupons });
}

export async function POST(req: Request) {
  const auth = await requireApiRole(["admin"]);
  if (auth.error) return auth.error;
  await connectDb();
  const body = (await req.json()) as {
    code?: string;
    kind?: "percent" | "fixed" | "free_item";
    value?: number;
    minOrderAmount?: number;
    maxDiscount?: number;
    active?: boolean;
    title?: string;
  };
  if (!body?.code?.trim() || !body.kind || typeof body.value !== "number") {
    return NextResponse.json({ error: "Invalid coupon payload" }, { status: 400 });
  }
  const coupon = await CouponModel.create({
    code: body.code.trim().toUpperCase(),
    kind: body.kind,
    value: Number(body.value),
    minOrderAmount: Number(body.minOrderAmount ?? 0),
    maxDiscount: Number(body.maxDiscount ?? 0),
    active: body.active ?? true,
    title: body.title ?? "",
  });
  return NextResponse.json({ coupon }, { status: 201 });
}

