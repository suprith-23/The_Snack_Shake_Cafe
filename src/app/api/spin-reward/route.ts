import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { SpinRewardModel } from "@/models/SpinReward";
import { CustomerModel } from "@/models/Customer";
import { CouponModel } from "@/models/Coupon";
import { OrderModel } from "@/models/Order";
import { getServerSession } from "@/lib/auth";

const REWARD_LIST = [
  { label: "10% Off", type: "discount", value: "10" },
  { label: "Free Fries", type: "free_item", value: "fries" },
  { label: "50 Points", type: "bonus_points", value: "50" },
  { label: "5% Off", type: "discount", value: "5" },
  { label: "Free Drink", type: "free_item", value: "drink" },
  { label: "100 Points", type: "bonus_points", value: "100" },
];

export async function POST(req: Request) {
  await connectDb();
  const body = (await req.json()) as {
    orderId: string;
    email?: string;
  };

  const { orderId, email } = body;

  if (!orderId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  try {
    const session = await getServerSession();
    const normalizedEmail = email?.trim().toLowerCase() || "";
    if (!normalizedEmail) {
      return NextResponse.json({ error: "Customer email required" }, { status: 400 });
    }
    if (!session || session.role !== "customer" || session.email !== normalizedEmail) {
      return NextResponse.json({ error: "Unauthorized spin request" }, { status: 401 });
    }

    const order = await OrderModel.findById(orderId).lean();
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    if ((order.customer?.email || "").trim().toLowerCase() !== normalizedEmail) {
      return NextResponse.json({ error: "This order does not belong to the logged-in customer" }, { status: 403 });
    }

    // Check if already spun for this order
    const existing = await SpinRewardModel.findOne({ orderId });
    if (existing) {
      return NextResponse.json({ error: "Already spun for this order" }, { status: 409 });
    }

    // SERVER-SIDE RANDOMIZATION
    const winningIndex = Math.floor(Math.random() * REWARD_LIST.length);
    const selectedReward = REWARD_LIST[winningIndex];
    const { type: rewardType, value: rewardValue, label: rewardLabel } = selectedReward;

    // Save spin reward
    const spinReward = await SpinRewardModel.create({
      orderId,
      email: normalizedEmail,
      rewardType,
      rewardValue,
    });

    let code: string | undefined;
    let couponExpiresAt: Date | null = null;

    // If bonus points, add to customer account
    if (rewardType === "bonus_points" && normalizedEmail) {
      const points = parseInt(rewardValue, 10);
      if (!isNaN(points)) {
        await CustomerModel.findOneAndUpdate(
          { email: normalizedEmail },
          {
            $inc: { points, lifetimePointsEarned: points },
            $push: {
              history: {
                kind: "earn",
                points,
                note: `Spin wheel bonus (Order: #${orderId.slice(-4)})`,
                createdAt: new Date(),
              },
            },
          },
          { upsert: true, new: true }
        );
      }
    } else if (normalizedEmail && (rewardType === "discount" || rewardType === "free_item")) {
      // Create a real coupon for the user that they can view on the Rewards page!
      code = `WIN-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      const isPercent = rewardType === "discount";
      const isFreeItem = rewardType === "free_item";
      const val = isPercent ? parseInt(rewardValue, 10) : 0;
      
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days valid
      
      await CouponModel.create({
        code,
        kind: isPercent ? "percent" : isFreeItem ? "free_item" : "fixed",
        value: val > 0 ? val : 0,
        minOrderAmount: isPercent ? 200 : 0,
        maxDiscount: isPercent ? 100 : 0,
        active: true,
        customerEmail: normalizedEmail,
        title: isPercent ? `${rewardValue}% OFF` : rewardLabel,
        expiresAt
      });
      couponExpiresAt = expiresAt;
    }

    return NextResponse.json({ 
      success: true, 
      spinReward: {
        id: spinReward._id.toString(),
        rewardType,
        rewardValue,
        rewardLabel,
      },
      winningIndex,
      couponCode: (typeof code !== "undefined") ? code : null,
      couponExpiresAt,
    });
  } catch (e) {
    console.error("Spin reward error:", e);
    return NextResponse.json({ error: "Failed to save reward" }, { status: 500 });
  }
}

// Get spin reward for an order
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("orderId");
  
  if (!orderId) {
    return NextResponse.json({ error: "Order ID required" }, { status: 400 });
  }
  
  await connectDb();
  const reward = await SpinRewardModel.findOne({ orderId }).lean();
  
  if (!reward) {
    return NextResponse.json({ hasSpun: false });
  }
  
  return NextResponse.json({
    hasSpun: true,
    reward: {
      type: reward.rewardType,
      value: reward.rewardValue,
    }
  });
}
