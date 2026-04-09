import { getServerSession } from "@/lib/auth";
import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { CustomerModel } from "@/models/Customer";
import { RewardItemModel } from "@/models/RewardItem";
import { CouponModel } from "@/models/Coupon";

export async function GET(req: Request) {
  await connectDb();
  const session = await getServerSession();
  const { searchParams } = new URL(req.url);
  const email = searchParams.get("email")?.trim().toLowerCase();
  
  if (!email) {
    return NextResponse.json({ error: "Email required" }, { status: 400 });
  }

  // Security: Ensure user can only see their own loyalty data
  if (!session || session.email !== email) {
    return NextResponse.json({ error: "Unauthorized. Please login as this customer." }, { status: 401 });
  }

  const now = new Date();
  await CouponModel.updateMany(
    { active: true, expiresAt: { $ne: null, $lte: now } },
    { $set: { active: false } }
  );

  const [customer, rewards, myCoupons, expiredCoupons] = await Promise.all([
    CustomerModel.findOne({ email }).lean(),
    RewardItemModel.find({ active: true }).sort({ pointsCost: 1 }).lean(),
    CouponModel.find({
      customerEmail: email,
      active: true,
      usedAt: null,
      $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }]
    }).sort({ createdAt: -1 }).lean(),
    CouponModel.find({
      customerEmail: email,
      $or: [{ usedAt: { $ne: null } }, { expiresAt: { $ne: null, $lte: now } }, { active: false }]
    }).sort({ updatedAt: -1 }).limit(20).lean(),
  ]);

  return NextResponse.json({
    customer: customer ?? { email, name: "", points: 0, history: [] },
    rewards,
    myCoupons,
    expiredCoupons,
  });
}

