import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { CouponModel } from "@/models/Coupon";
import { getServerSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    await connectDb();
    const session = await getServerSession();
    const { code, subtotal } = await req.json();

    if (!code || typeof subtotal !== "number") {
      return NextResponse.json({ error: "Code and subtotal required" }, { status: 400 });
    }
    if (!session || session.role !== "customer") {
      return NextResponse.json({ error: "Please login to apply a coupon" }, { status: 401 });
    }

    const requestedCode = code.trim().toUpperCase();
    const coupon = await CouponModel.findOne({ code: requestedCode, active: true, usedAt: null }).lean();

    if (!coupon) {
      return NextResponse.json({ error: "Invalid or inactive coupon code" }, { status: 404 });
    }
    if (coupon.customerEmail && coupon.customerEmail !== session.email) {
      return NextResponse.json({ error: "This coupon belongs to another account" }, { status: 403 });
    }

    if (coupon.expiresAt && new Date() > new Date(coupon.expiresAt)) {
      return NextResponse.json({ error: "This coupon has expired" }, { status: 400 });
    }
    if (coupon.kind === "free_item") {
      return NextResponse.json(
        { error: "This offer is redeemable at counter only, not at online checkout." },
        { status: 400 }
      );
    }

    if (subtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        { error: `Minimum order amount for this coupon is ₹${coupon.minOrderAmount}` },
        { status: 400 }
      );
    }

    let discount = 0;
    if (coupon.kind === "percent") {
      discount = (subtotal * coupon.value) / 100;
      if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
    } else {
      discount = coupon.value;
    }

    return NextResponse.json({
      ok: true,
      coupon: { code: coupon.code, kind: coupon.kind, value: coupon.value },
      discountAmount: discount
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to validate coupon" }, { status: 500 });
  }
}
