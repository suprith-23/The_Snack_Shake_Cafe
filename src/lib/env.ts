import { z } from "zod";

const mongoSchema = z.string().min(1);
const cloudSchema = z.object({
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
});

export function getMongoUri() {
  const parsed = mongoSchema.safeParse(process.env.MONGODB_URI);
  if (!parsed.success) {
    throw new Error("Missing env: MONGODB_URI");
  }
  return parsed.data;
}

export function getCloudinaryEnv() {
  const parsed = cloudSchema.safeParse({
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET,
  });
  return parsed.success ? parsed.data : null;
}

export function cloudinaryEnabled() {
  return getCloudinaryEnv() !== null;
}

