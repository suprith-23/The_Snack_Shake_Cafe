import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { CouponModel } from "@/models/Coupon";
import { requireApiRole } from "@/lib/server/adminAuth";

export async function PATCH(
  req: Request,
  ctx: RouteContext<"/api/admin/coupons/[id]">,
) {
  const auth = await requireApiRole(["admin"]);
  if (auth.error) return auth.error;

  await connectDb();
  const { id } = await ctx.params;
  const body = (await req.json()) as {
    code?: string;
    kind?: "percent" | "fixed" | "free_item";
    value?: number;
    minOrderAmount?: number;
    maxDiscount?: number;
    active?: boolean;
    title?: string;
    expiresAt?: string | null;
  };

  const update: Record<string, unknown> = {};
  if (typeof body.code === "string") update.code = body.code.trim().toUpperCase();
  if (body.kind) update.kind = body.kind;
  if (typeof body.value === "number") update.value = Number(body.value);
  if (typeof body.minOrderAmount === "number") {
    update.minOrderAmount = Number(body.minOrderAmount);
  }
  if (typeof body.maxDiscount === "number") update.maxDiscount = Number(body.maxDiscount);
  if (typeof body.active === "boolean") update.active = body.active;
  if (typeof body.title === "string") update.title = body.title.trim();
  if (typeof body.expiresAt !== "undefined") {
    update.expiresAt = body.expiresAt ? new Date(body.expiresAt) : null;
  }

  if (
    typeof update.kind !== "undefined" &&
    update.kind === "free_item" &&
    typeof update.value === "undefined"
  ) {
    // Keep free-item offers as zero-value by default when only kind changes.
    update.value = 0;
  }

  const coupon = await CouponModel.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
  if (!coupon) {
    return NextResponse.json({ error: "Coupon not found" }, { status: 404 });
  }

  return NextResponse.json({ coupon });
}
