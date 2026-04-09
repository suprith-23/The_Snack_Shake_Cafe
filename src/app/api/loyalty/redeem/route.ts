import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { CustomerModel } from "@/models/Customer";
import { RewardItemModel } from "@/models/RewardItem";
import { CouponModel } from "@/models/Coupon";
import { getServerSession } from "@/lib/auth";

export async function POST(req: Request) {
  await connectDb();
  const session = await getServerSession();
  const body = (await req.json()) as { email?: string; rewardId?: string };
  const normalizedEmail = body.email?.trim().toLowerCase();

  if (!normalizedEmail || !body.rewardId) {
    return NextResponse.json({ error: "Email and rewardId required" }, { status: 400 });
  }

  // Security: Ensure user can only redeem for themselves
  if (!session || session.email !== normalizedEmail) {
    return NextResponse.json({ error: "Unauthorized. Please login as this customer." }, { status: 401 });
  }

  const [customer, reward] = await Promise.all([
    CustomerModel.findOne({ email: normalizedEmail }),
    RewardItemModel.findById(body.rewardId),
  ]);

  if (!reward || !reward.active) return NextResponse.json({ error: "Invalid reward" }, { status: 404 });
  if (!customer) return NextResponse.json({ error: "Customer not found" }, { status: 404 });

  if (customer.points < reward.pointsCost) {
    return NextResponse.json({ error: "Insufficient points" }, { status: 400 });
  }

  customer.points -= reward.pointsCost;
  customer.history.push({
    kind: "redeem",
    points: reward.pointsCost,
    note: `Redeemed: ${reward.name}`,
    orderId: "",
    createdAt: new Date(),
  });
  await customer.save();

  // Generate a code based on the reward name
  const safePrefix = reward.name.replace(/[^A-Z0-9]/ig, "").substring(0, 5).toUpperCase() || "REWARD";
  const couponCode = `${safePrefix}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
  
  // Decide if percent or fixed cost based on reward name string
  const isPercent = reward.name.includes("%");
  const numberMatch = reward.name.match(/\d+/);
  const val = numberMatch ? parseInt(numberMatch[0]) : 0;

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30); // 30 days valid

  await CouponModel.create({
    code: couponCode,
    kind: isPercent ? "percent" : "fixed",
    value: val,
    minOrderAmount: 0,
    active: true,
    customerEmail: normalizedEmail,
    title: reward.name,
    expiresAt
  });

  return NextResponse.json({
    ok: true,
    redeemed: reward.name,
    pointsLeft: customer.points,
    couponCode
  });
}

