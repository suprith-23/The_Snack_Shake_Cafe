import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type AppRole = "admin" | "staff" | "customer";

type TokenPayload = {
  sub: string;
  role: AppRole;
  name: string;
  email: string;
};

const COOKIE_NAME = "ssc_auth";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing env: JWT_SECRET");
  return secret;
}

export function signAuthToken(payload: TokenPayload) {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: "7d" });
}

export function verifyAuthToken(token: string) {
  return jwt.verify(token, getJwtSecret()) as TokenPayload;
}

export async function getServerSession() {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    return verifyAuthToken(token);
  } catch {
    return null;
  }
}

export async function requireSession(roles?: AppRole[]) {
  const session = await getServerSession();
  if (!session) redirect("/auth/login");
  if (roles && !roles.includes(session.role)) redirect("/auth/login");
  return session;
}

export const AUTH_COOKIE_NAME = COOKIE_NAME;

