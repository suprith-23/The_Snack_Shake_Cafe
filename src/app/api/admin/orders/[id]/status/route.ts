import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { requireApiRole } from "@/lib/server/adminAuth";
import { publishOrderEvent } from "@/lib/realtimePublish";

const ALLOWED = ["Pending", "Preparing", "Ready", "Completed", "Cancelled"] as const;

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();
  const { id } = await params;
  const body = (await req.json()) as { status?: (typeof ALLOWED)[number]; prepMinutes?: number };

  if (!body.status || !ALLOWED.includes(body.status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const prepMinutes = Math.max(0, Math.min(240, Number(body.prepMinutes ?? 0)));
  const etaAt = prepMinutes > 0 ? new Date(Date.now() + prepMinutes * 60 * 1000) : null;

  const updated = await OrderModel.findByIdAndUpdate(
    id,
    { status: body.status, prepMinutes, etaAt },
    { new: true },
  ).lean();
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await publishOrderEvent({
    orderId: updated._id.toString(),
    status: String(updated.status),
    prepMinutes: Number(updated.prepMinutes ?? 0),
    etaAt: (updated.etaAt as Date | null | undefined) ?? null,
  });
  return NextResponse.json({ order: updated });
}

