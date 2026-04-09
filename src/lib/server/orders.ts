import { connectDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";

export async function getOrderById(id: string) {
  await connectDb();
  const order = await OrderModel.findById(id).lean();
  if (!order) return null;
  return {
    _id: order._id.toString(),
    orderType: order.orderType,
    status: order.status,
    items: order.items,
    notes: order.notes || "",
    customer: order.customer,
    totals: order.totals ?? { subtotal: 0, discount: 0, tax: 0, total: 0 },
    payment: (order.payment as { status: "unpaid" | "paid" | "failed" } | null) ?? { status: "unpaid" },
    prepMinutes: order.prepMinutes ?? 0,
    etaAt: order.etaAt ?? null,
    createdAt: order.createdAt,
  };
}

