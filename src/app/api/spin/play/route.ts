import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { CustomerModel } from "@/models/Customer";
import { CouponModel } from "@/models/Coupon";
import { getServerSession } from "@/lib/auth";

const PRIZE_LIST = [
  "10% OFF",
  "2 Points",
  "Better Luck Next Time",
  "5 Points",
  "10 Points",
  "10% OFF",
  "1 Point",
  "20 Points",
];

export async function POST(req: Request) {
  try {
    await connectDb();
    const session = await getServerSession();
    const { email } = await req.json();
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail) {
      return NextResponse.json({ error: "Email required" }, { status: 400 });
    }
    if (!session || session.role !== "customer" || session.email !== normalizedEmail) {
      return NextResponse.json({ error: "Unauthorized spin request" }, { status: 401 });
    }

    const customer = await CustomerModel.findOne({ email: normalizedEmail });
    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    if (customer.availableSpins <= 0) {
      return NextResponse.json({ error: "No spins available" }, { status: 400 });
    }

    // Deduct one spin
    customer.availableSpins -= 1;

    // RANDOMNESS ON SERVER
    const winningIndex = Math.floor(Math.random() * PRIZE_LIST.length);
    const prize = PRIZE_LIST[winningIndex];

    let responseMessage = "Thanks for playing!";
    let awardedCouponCode = null;
    let couponExpiresAt: Date | null = null;

    if (prize.includes("Point")) {
      const p = parseInt(prize, 10);
      if (!isNaN(p)) {
        customer.points += p;
        customer.lifetimePointsEarned += p;
        customer.history.push({
          kind: "earn",
          points: p,
          note: `Won from Spin Wheel`
        });
        responseMessage = `Awesome! ${p} points added to your account.`;
      }
    } else if (prize === "10% OFF") {
      // Create a unique coupon code for this user
      const code = `SPIN10-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now
      
      await CouponModel.create({
        code,
        kind: "percent",
        value: 10,
        minOrderAmount: 200,
        maxDiscount: 100, // Safe maximum discount
        active: true,
        customerEmail: customer.email,
        title: "Spin Reward 10% OFF",
        expiresAt
      });
      awardedCouponCode = code;
      couponExpiresAt = expiresAt;
      responseMessage = `You won 10% OFF on your next order above ₹200! Code: ${code} (Valid for 7 days)`;
    }

    await customer.save();

    return NextResponse.json({
      ok: true,
      message: responseMessage,
      couponCode: awardedCouponCode,
      couponExpiresAt,
      availableSpins: customer.availableSpins,
      winningIndex,
      prize
    });
  } catch (error) {
    console.error("Spin claim error:", error);
    return NextResponse.json({ error: "Failed to claim spin reward" }, { status: 500 });
  }
}
