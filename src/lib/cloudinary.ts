import { v2 as cloudinary } from "cloudinary";
import { getCloudinaryEnv } from "@/lib/env";

let configured = false;

export function getCloudinary() {
  const env = getCloudinaryEnv();
  if (!env) return null;
  if (!configured) {
    cloudinary.config({
      cloud_name: env.CLOUDINARY_CLOUD_NAME,
      api_key: env.CLOUDINARY_API_KEY,
      api_secret: env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

