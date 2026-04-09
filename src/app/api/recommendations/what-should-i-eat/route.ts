import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { MenuItemModel } from "@/models/MenuItem";
import { OrderModel } from "@/models/Order";

export async function POST(req: Request) {
  await connectDb();
  const body = (await req.json()) as { cartItemNames?: string[] };
  const cart = new Set((body.cartItemNames ?? []).map((x) => x.toLowerCase()));
  const hour = new Date().getHours();

  const [menu, recentOrders] = await Promise.all([
    MenuItemModel.find({}).lean(),
    OrderModel.find({ createdAt: { $gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14) } }).lean(),
  ]);

  const pop = new Map<string, number>();
  for (const o of recentOrders) {
    for (const it of o.items ?? []) {
      const n = String(it.name ?? "");
      pop.set(n, (pop.get(n) ?? 0) + Number(it.qty ?? 0));
    }
  }

  const scored = menu.map((m) => {
    let score = pop.get(m.name) ?? 0;
    if (m.isRecommended) score += 5;
    if (m.isBestSeller) score += 7;
    if (cart.has(m.name.toLowerCase())) score -= 5;
    const cat = String(m.category).toLowerCase();
    if (hour >= 16 && (cat.includes("shakes") || cat.includes("dessert"))) score += 3;
    if (hour <= 11 && (cat.includes("sandwich") || cat.includes("maggi"))) score += 3;
    return { _id: m._id.toString(), name: m.name, price: m.price, category: m.category, score };
  });

  const suggestions = scored.sort((a, b) => b.score - a.score).slice(0, 5);
  return NextResponse.json({ suggestions });
}

