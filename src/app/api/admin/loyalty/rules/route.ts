import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/adminAuth";
import { connectDb } from "@/lib/db";
import { LoyaltyRuleModel } from "@/models/LoyaltyRule";

export async function GET() {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();
  let rule = await LoyaltyRuleModel.findOne({ key: "default" }).lean();
  if (!rule) {
    rule = (
      await LoyaltyRuleModel.create({
        key: "default",
        pointsPerAmount: 1,
        baseAmount: 100,
        active: true,
      })
    ).toObject();
  }
  return NextResponse.json({ rule });
}

export async function POST(req: Request) {
  const auth = await requireApiRole(["admin"]);
  if (auth.error) return auth.error;
  await connectDb();
  const body = (await req.json()) as {
    pointsPerAmount?: number;
    baseAmount?: number;
    active?: boolean;
  };
  const updated = await LoyaltyRuleModel.findOneAndUpdate(
    { key: "default" },
    {
      $set: {
        pointsPerAmount: Number(body.pointsPerAmount ?? 1),
        baseAmount: Number(body.baseAmount ?? 100),
        active: body.active ?? true,
      },
    },
    { upsert: true, new: true },
  ).lean();
  return NextResponse.json({ rule: updated });
}

