import { LoyaltyRuleModel } from "@/models/LoyaltyRule";
import { CustomerModel } from "@/models/Customer";
import { connectDb } from "@/lib/db";

export async function getActiveLoyaltyRule() {
  await connectDb();
  let rule = await LoyaltyRuleModel.findOne({ key: "default" });
  if (!rule) {
    rule = await LoyaltyRuleModel.create({
      key: "default",
      pointsPerAmount: 1,
      baseAmount: 100,
      active: true,
    });
  }
  return rule;
}

export async function awardPointsFromOrder(params: {
  phone?: string;
  customerName?: string;
  total: number;
  orderId: string;
}) {
  const phone = params.phone?.trim();
  if (!phone) return { awarded: 0 };
  await connectDb();
  const rule = await getActiveLoyaltyRule();
  if (!rule.active || rule.baseAmount <= 0 || rule.pointsPerAmount <= 0) return { awarded: 0 };

  const units = Math.floor(params.total / rule.baseAmount);
  const points = units * rule.pointsPerAmount;
  if (points <= 0) return { awarded: 0 };

  const customer = await CustomerModel.findOneAndUpdate(
    { phone },
    {
      $setOnInsert: { phone, name: params.customerName || "" },
      $inc: { points, lifetimePointsEarned: points },
      $push: {
        history: { kind: "earn", points, note: "Order reward", orderId: params.orderId },
      },
    },
    { new: true, upsert: true },
  ).lean();

  return { awarded: points, customer };
}

