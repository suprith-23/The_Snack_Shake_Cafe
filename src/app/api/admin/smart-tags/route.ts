import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { MenuItemModel } from "@/models/MenuItem";
import { OrderModel } from "@/models/Order";
import { requireApiRole } from "@/lib/server/adminAuth";

// POST: Auto-detect trending items and update tags
export async function POST() {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;

  await connectDb();
  
  const last7Days = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  
  // Get all orders from last 7 days
  const recentOrders = await OrderModel.find({
    createdAt: { $gte: last7Days },
  }).lean();
  
  // Count item frequency
  const itemCount = new Map<string, number>();
  for (const order of recentOrders) {
    for (const item of order.items || []) {
      const name = String(item.name);
      itemCount.set(name, (itemCount.get(name) || 0) + (Number(item.qty) || 1));
    }
  }
  
  // Get all menu items
  const menuItems = await MenuItemModel.find({}).lean();
  
  // Calculate mean and std dev
  const counts = Array.from(itemCount.values());
  const mean = counts.reduce((a, b) => a + b, 0) / (counts.length || 1);
  const variance = counts.reduce((acc, c) => acc + Math.pow(c - mean, 2), 0) / (counts.length || 1);
  const stdDev = Math.sqrt(variance);
  
  // Items above mean + 0.5 std dev are trending
  const trendingThreshold = mean + stdDev * 0.5;
  
  // Update tags
  const updated: string[] = [];
  for (const menuItem of menuItems) {
    const count = itemCount.get(menuItem.name) || 0;
    const tags = new Set(menuItem.tags || []);
    
    if (count >= trendingThreshold && trendingThreshold > 0) {
      tags.add("Trending");
      updated.push(menuItem.name);
    } else {
      tags.delete("Trending");
    }
    
    await MenuItemModel.updateOne(
      { _id: menuItem._id },
      { $set: { tags: Array.from(tags) } }
    );
  }
  
  return NextResponse.json({
    success: true,
    trendingItems: updated,
    threshold: Math.round(trendingThreshold),
    period: "7 days",
  });
}

// GET: Get current trending items
export async function GET() {
  await connectDb();
  
  const trending = await MenuItemModel.find({
    tags: "Trending",
  })
    .select("name price category")
    .lean();
  
  return NextResponse.json({
    trending: trending.map((m) => ({
      _id: m._id.toString(),
      name: m.name,
      price: m.price,
      category: m.category,
    })),
  });
}
