import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { requireApiRole } from "@/lib/server/adminAuth";
import { ComboRuleModel } from "@/models/ComboRule";

export async function GET() {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();
  const combos = await ComboRuleModel.find({}).sort({ createdAt: -1 }).lean();
  return NextResponse.json({ combos });
}

export async function POST(req: Request) {
  const auth = await requireApiRole(["admin"]);
  if (auth.error) return auth.error;
  await connectDb();
  const body = (await req.json()) as {
    name?: string;
    mainCategory?: string;
    addonCategory?: string;
    discountPercent?: number;
    active?: boolean;
  };
  if (!body.name || !body.mainCategory || !body.addonCategory) {
    return NextResponse.json({ error: "Invalid combo payload" }, { status: 400 });
  }
  const combo = await ComboRuleModel.create({
    name: body.name,
    mainCategory: body.mainCategory,
    addonCategory: body.addonCategory,
    discountPercent: Number(body.discountPercent ?? 10),
    active: body.active ?? true,
  });
  return NextResponse.json({ combo }, { status: 201 });
}

