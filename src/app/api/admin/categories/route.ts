import { NextResponse } from "next/server";
import { connectDb } from "@/lib/db";
import { CategoryModel } from "@/models/Category";
import { requireApiRole } from "@/lib/server/adminAuth";

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;
  await connectDb();
  const categories = await CategoryModel.find({}).sort({ sortOrder: 1, name: 1 }).lean();
  return NextResponse.json({ categories });
}

export async function POST(req: Request) {
  const auth = await requireApiRole(["admin"]);
  if (auth.error) return auth.error;
  await connectDb();
  const body = (await req.json()) as { name?: string; active?: boolean; sortOrder?: number };
  if (!body?.name?.trim()) {
    return NextResponse.json({ error: "Name required" }, { status: 400 });
  }
  const name = body.name.trim();
  const slug = slugify(name);
  const created = await CategoryModel.create({
    name,
    slug,
    active: body.active ?? true,
    sortOrder: Number(body.sortOrder ?? 0),
  });
  return NextResponse.json({ category: created }, { status: 201 });
}

