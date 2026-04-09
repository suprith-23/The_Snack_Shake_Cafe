import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { requireApiRole } from "@/lib/server/adminAuth";

type AnyObj = Record<string, unknown>;

function dateKey(d: Date) {
  return d.toISOString().slice(0, 10);
}

export async function GET() {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();

  const since = new Date(Date.now() - 1000 * 60 * 60 * 24 * 14);
  const orders = (await OrderModel.find({ createdAt: { $gte: since } }).lean()) as AnyObj[];

  const dailyMap = new Map<string, { revenue: number; orders: number }>();
  const hourMap = new Map<number, number>();
  const itemMap = new Map<string, number>();

  for (const o of orders) {
    const createdAt = new Date(String(o.createdAt));
    const key = dateKey(createdAt);
    const total = Number((o.totals as AnyObj | undefined)?.total ?? 0);
    const day = dailyMap.get(key) ?? { revenue: 0, orders: 0 };
    day.revenue += total;
    day.orders += 1;
    dailyMap.set(key, day);

    const h = createdAt.getHours();
    hourMap.set(h, (hourMap.get(h) ?? 0) + 1);

    const items = ((o.items as AnyObj[] | undefined) ?? []).map((i) => ({
      name: String(i.name ?? ""),
      qty: Number(i.qty ?? 0),
    }));
    for (const it of items) {
      if (!it.name) continue;
      itemMap.set(it.name, (itemMap.get(it.name) ?? 0) + it.qty);
    }
  }

  const dailyRevenue = [...dailyMap.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, val]) => ({ date, revenue: Number(val.revenue.toFixed(2)) }));

  const ordersPerDay = [...dailyMap.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, val]) => ({ date, orders: val.orders }));

  const peakHours = [...hourMap.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([hour, orders]) => ({ hour: `${hour}:00`, orders }));

  const bestSellers = [...itemMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, qty]) => ({ name, qty }));

  return NextResponse.json({ dailyRevenue, ordersPerDay, peakHours, bestSellers });
}

