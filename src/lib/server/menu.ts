import { connectDb } from "@/lib/db";
import { MenuItemModel } from "@/models/MenuItem";
import { OrderModel } from "@/models/Order";

export async function getMenuItems() {
  await connectDb();
  const [items, recentOrders] = await Promise.all([
    MenuItemModel.find({}).sort({ category: 1, name: 1 }).lean(),
    OrderModel.find({
      createdAt: { $gte: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7) },
    })
      .select({ items: 1 })
      .lean(),
  ]);

  const soldCounts = new Map<string, number>();
  for (const o of recentOrders) {
    for (const it of o.items ?? []) {
      const key = String(it.name ?? "");
      if (!key) continue;
      soldCounts.set(key, (soldCounts.get(key) ?? 0) + Number(it.qty ?? 0));
    }
  }
  const trendingNames = new Set(
    [...soldCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name]) => name),
  );

  return items.map((i) => ({
    _id: i._id.toString(),
    name: i.name,
    price: i.price,
    category: i.category,
    image: i.image || "",
    isBestSeller: !!i.isBestSeller,
    isRecommended: !!i.isRecommended,
    tags: Array.from(
      new Set([
        ...(Array.isArray(i.tags) ? i.tags : []),
        ...(trendingNames.has(i.name) ? ["Trending"] : []),
        ...(i.isBestSeller ? ["Best Seller"] : []),
        ...(i.isRecommended ? ["Recommended"] : []),
      ]),
    ),
  }));
}

