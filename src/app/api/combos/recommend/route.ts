import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { ComboRuleModel } from "@/models/ComboRule";
import { MenuItemModel } from "@/models/MenuItem";

export async function GET() {
  await connectDb();
  const rules = await ComboRuleModel.find({ active: true }).lean();
  const all = await MenuItemModel.find({}).lean();

  const combos = rules
    .map((r) => {
      const mains = all.filter((i) => i.category === r.mainCategory).slice(0, 5);
      const addons = all.filter((i) => i.category === r.addonCategory).slice(0, 5);
      return { ...r, mains, addons };
    })
    .filter((c) => c.mains.length && c.addons.length);

  return NextResponse.json({ combos });
}

