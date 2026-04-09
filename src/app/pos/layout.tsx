import { requireSession } from "@/lib/auth";

export default async function PosLayout({ children }: { children: React.ReactNode }) {
  await requireSession(["admin", "staff"]);
  return children;
}

