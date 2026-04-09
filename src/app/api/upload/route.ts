import { NextResponse } from "next/server";
import { getCloudinary } from "@/lib/cloudinary";
import { requireApiRole } from "@/lib/server/adminAuth";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const auth = await requireApiRole(["admin", "staff"]);
  if (auth.error) return auth.error;

  const cloudinary = getCloudinary();
  if (!cloudinary) {
    return NextResponse.json(
      { error: "Cloudinary not configured. Set env vars to enable uploads." },
      { status: 400 },
    );
  }

  const form = await req.formData();
  const file = form.get("file");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ error: "Missing file" }, { status: 400 });
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const result = await new Promise<{ secure_url: string; public_id: string }>(
    (resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "snack-shakes-cafe/menu",
          resource_type: "image",
          overwrite: false,
        },
        (err, res) => {
          if (err || !res) return reject(err);
          resolve({ secure_url: res.secure_url, public_id: res.public_id });
        },
      );
      stream.end(buffer);
    },
  );

  return NextResponse.json({ url: result.secure_url, publicId: result.public_id });
}

