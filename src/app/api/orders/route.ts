import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { orderCreateSchema } from "@/lib/validation";
import { CouponModel } from "@/models/Coupon";
import { getServerSession } from "@/lib/auth";

function calcTotals(items: Array<{ unitPrice: number; qty: number }>, discount = 0) {
  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const appliedDiscount = Math.max(0, Math.min(discount, subtotal));
  const tax = 0;
  const total = subtotal - appliedDiscount + tax;
  return { subtotal, discount: appliedDiscount, tax, total };
}

export async function POST(req: Request) {
  await connectDb();
  const session = await getServerSession();
  const body = await req.json();
  const parsed = orderCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  let discount = 0;
  let appliedCoupon: { code: string; type: "percent" | "fixed"; value: number } | null = null;
  let consumedCouponId = "";
  const requestEmail = parsed.data.customer?.email?.trim().toLowerCase() || "";
  if (!session || session.role !== "customer" || session.email !== requestEmail) {
    return NextResponse.json({ error: "Unauthorized order request" }, { status: 401 });
  }

  const subtotal = parsed.data.items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const requestedCode = parsed.data.couponCode?.trim().toUpperCase();
  if (requestedCode) {
    const coupon = await CouponModel.findOne({
      code: requestedCode,
      active: true,
      usedAt: null,
      $or: [{ customerEmail: "" }, { customerEmail: requestEmail }],
    });
    if (coupon && (!coupon.expiresAt || new Date(coupon.expiresAt) > new Date()) && subtotal >= coupon.minOrderAmount) {
      if (coupon.kind === "percent") {
        discount = (subtotal * coupon.value) / 100;
        if (coupon.maxDiscount > 0) discount = Math.min(discount, coupon.maxDiscount);
      } else if (coupon.kind === "fixed") {
        discount = coupon.value;
      } else {
        return NextResponse.json({ error: "Free item offers cannot be applied at checkout." }, { status: 400 });
      }
      appliedCoupon = { code: coupon.code, type: coupon.kind === "percent" ? "percent" : "fixed", value: coupon.value };
      consumedCouponId = coupon._id.toString();
    } else {
      return NextResponse.json({ error: "Coupon is invalid, expired, or below minimum order value" }, { status: 400 });
    }
  }

  const totals = calcTotals(parsed.data.items, discount);
  const created = await OrderModel.create({
    ...parsed.data,
    totals,
    coupon: appliedCoupon ?? { code: "", type: "", value: 0 },
    payment: { method: "COD", status: "unpaid" },
    status: "Pending",
  });

  if (consumedCouponId) {
    const used = await CouponModel.updateOne(
      {
        _id: consumedCouponId,
        active: true,
        usedAt: null,
      },
      {
        $set: { usedAt: new Date(), active: false },
      }
    );
    if (used.modifiedCount === 0) {
      await OrderModel.deleteOne({ _id: created._id });
      return NextResponse.json({ error: "Coupon was already used. Please place order again." }, { status: 409 });
    }
  }

  return NextResponse.json({ orderId: created._id.toString() }, { status: 201 });
}

