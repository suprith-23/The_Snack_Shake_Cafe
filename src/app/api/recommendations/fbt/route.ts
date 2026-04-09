import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";

export async function POST(req: Request) {
  await connectDb();
  const body = (await req.json()) as { cartItemNames?: string[] };
  const cart = new Set((body.cartItemNames ?? []).map((x) => x.toLowerCase()));
  if (!cart.size) return NextResponse.json({ items: [] });

  const orders = await OrderModel.find({
    createdAt: { $gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30) },
  })
    .select({ items: 1 })
    .lean();

  const count = new Map<string, number>();
  for (const o of orders) {
    const names = new Set((o.items ?? []).map((it) => String(it.name ?? "").toLowerCase()));
    const hasCartItem = [...cart].some((n) => names.has(n));
    if (!hasCartItem) continue;
    for (const n of names) {
      if (!n || cart.has(n)) continue;
      count.set(n, (count.get(n) ?? 0) + 1);
    }
  }

  const items = [...count.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, freq]) => ({ name, freq }));

  return NextResponse.json({ items });
}

