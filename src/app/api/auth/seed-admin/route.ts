import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/db";
import { UserModel } from "@/models/User";

export async function GET() {
  return POST();
}

export async function POST() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not allowed" }, { status: 403 });
  }

  await connectDb();

  const count = await UserModel.countDocuments();
  if (count > 0) {
    return NextResponse.json({ ok: true, message: "Users already exist" });
  }

  const passwordHash = await bcrypt.hash("admin123", 10);
  await UserModel.create({
    name: "Cafe Admin",
    email: "admin@snackshakes.local",
    passwordHash,
    role: "admin",
    active: true,
  });

  const staffHash = await bcrypt.hash("staff123", 10);
  await UserModel.create({
    name: "Counter Staff",
    email: "staff@snackshakes.local",
    passwordHash: staffHash,
    role: "staff",
    active: true,
  });

  return NextResponse.json({
    ok: true,
    message: "Seeded admin and staff",
    credentials: [
      { email: "admin@snackshakes.local", password: "admin123" },
      { email: "staff@snackshakes.local", password: "staff123" },
    ],
  });
}

