import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { MenuItemModel } from "@/models/MenuItem";
import { menuItemInputSchema } from "@/lib/validation";
import { requireApiRole } from "@/lib/server/adminAuth";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await connectDb();
  const { id } = await params;
  const item = await MenuItemModel.findById(id).lean();
  if (!item) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ item });
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();
  const { id } = await params;
  const body = await req.json();
  const parsed = menuItemInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const updated = await MenuItemModel.findByIdAndUpdate(id, parsed.data, {
    new: true,
    runValidators: true,
  }).lean();
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ item: updated });
}

export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiRole(["admin"]);
  if (auth.error) return auth.error;
  await connectDb();
  const { id } = await params;
  const deleted = await MenuItemModel.findByIdAndDelete(id).lean();
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true });
}

