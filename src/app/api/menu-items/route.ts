import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { MenuItemModel } from "@/models/MenuItem";
import { menuItemInputSchema } from "@/lib/validation";
import { requireApiRole } from "@/lib/server/adminAuth";

export async function GET(req: Request) {
  await connectDb();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q");

  const filter: Record<string, unknown> = {};
  if (category) filter.category = category;
  if (q) filter.$text = { $search: q };

  const items = await MenuItemModel.find(filter).sort({ category: 1, name: 1 }).lean();
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();
  const body = await req.json();
  const parsed = menuItemInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const created = await MenuItemModel.create(parsed.data);
  return NextResponse.json({ item: created }, { status: 201 });
}

