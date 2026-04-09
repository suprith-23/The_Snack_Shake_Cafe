import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { connectDb } from "@/lib/db";
import { MenuItemModel } from "@/models/MenuItem";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const table = searchParams.get("table") || "";
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  
  // Generate a direct menu link with table info embedded
  const menuUrl = `${baseUrl}/menu?table=${encodeURIComponent(table)}&qr=true`;
  
  try {
    const qrDataUrl = await QRCode.toDataURL(menuUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: "#18181b", // zinc-900
        light: "#ffffff",
      },
    });
    
    return NextResponse.json({ 
      qrDataUrl, 
      url: menuUrl,
      table: table || undefined 
    });
  } catch (e) {
    return NextResponse.json({ error: "Failed to generate QR" }, { status: 500 });
  }
}

// Get menu items for QR scan landing
export async function POST(req: Request) {
  await connectDb();
  const body = (await req.json()) as { table?: string };
  const table = body.table || "";
  
  // Get featured/best seller items for immediate display
  const items = await MenuItemModel.find({
    $or: [{ isBestSeller: true }, { isRecommended: true }],
  })
    .limit(6)
    .lean();
  
  return NextResponse.json({ 
    table, 
    featured: items.map((m) => ({
      _id: m._id.toString(),
      name: m.name,
      price: m.price,
      category: m.category,
      image: m.image,
    }))
  });
}
