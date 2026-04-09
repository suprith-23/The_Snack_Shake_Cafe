import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { requireApiRole } from "@/lib/server/adminAuth";

const VALID_STATUSES = ["Pending", "Preparing", "Ready", "Completed", "Cancelled"] as const;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();

  const { id } = await params;
  const order = await OrderModel.findById(id).lean();
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ order });
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();

  const { id } = await params;
  const body = (await req.json()) as { status?: string; prepMinutes?: number };
  if (body?.status && !VALID_STATUSES.includes(body.status as typeof VALID_STATUSES[number])) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  const updateData: any = {};
  if (body.status) updateData.status = body.status;
  if (typeof body.prepMinutes === "number") updateData.prepMinutes = body.prepMinutes;

  const order = await OrderModel.findByIdAndUpdate(
    id,
    updateData,
    { new: true },
  ).lean();

  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Emit Real-time update via Socket.IO server
  const realtimeUrl = process.env.NEXT_PUBLIC_REALTIME_URL || "http://localhost:4001";
  try {
    await fetch(`${realtimeUrl}/emit`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "x-realtime-token": process.env.REALTIME_EMIT_TOKEN || ""
      },
      body: JSON.stringify({
        event: "order:status",
        room: `order:${id}`,
        payload: {
          status: order.status,
          prepMinutes: order.prepMinutes
        }
      })
    });
  } catch (e) {
    console.error("Failed to emit socket event:", e);
  }

  return NextResponse.json({ ok: true, order });
}
