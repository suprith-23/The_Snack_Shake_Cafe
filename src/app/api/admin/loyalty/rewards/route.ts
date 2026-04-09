import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/server/adminAuth";
import { connectDb } from "@/lib/db";
import { RewardItemModel } from "@/models/RewardItem";

export async function GET() {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();
  const rewards = await RewardItemModel.find({}).sort({ pointsCost: 1 }).lean();
  return NextResponse.json({ rewards });
}

export async function POST(req: Request) {
  const auth = await requireApiRole(["admin"]);
  if (auth.error) return auth.error;
  await connectDb();
  const body = (await req.json()) as {
    name?: string;
    description?: string;
    pointsCost?: number;
    active?: boolean;
  };
  if (!body.name?.trim() || !body.pointsCost || Number(body.pointsCost) <= 0) {
    return NextResponse.json({ error: "Invalid reward payload" }, { status: 400 });
  }
  const reward = await RewardItemModel.create({
    name: body.name.trim(),
    description: body.description?.trim() || "",
    pointsCost: Number(body.pointsCost),
    active: body.active ?? true,
  });
  return NextResponse.json({ reward }, { status: 201 });
}

