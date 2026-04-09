import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { LogoutButton } from "@/components/auth/LogoutButton";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireSession(["admin"]);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <header className="sticky top-0 z-20 border-b border-[#2a2a2a] bg-[#0a0a0a]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 sm:px-6 py-4">
          <div>
            <div className="text-xl font-black">
              <span className="text-orange-500">SNACK</span>
              <span className="text-white">SHAKES</span>
              <span className="text-xs ml-2 text-gray-500">ADMIN</span>
            </div>
            <div className="text-xs text-gray-400">
              Signed in as <span className="text-orange-400">{session.name}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <nav className="hidden sm:flex items-center gap-1 text-sm font-semibold">
              <Link
                href="/admin"
                className="px-3 py-2 rounded-lg text-gray-300 hover:text-orange-400 hover:bg-[#1a1a1a] transition-all"
              >
                Overview
              </Link>
              <Link
                href="/admin/menu"
                className="px-3 py-2 rounded-lg text-gray-300 hover:text-orange-400 hover:bg-[#1a1a1a] transition-all"
              >
                Menu
              </Link>
              <Link
                href="/admin/analytics"
                className="px-3 py-2 rounded-lg text-gray-300 hover:text-orange-400 hover:bg-[#1a1a1a] transition-all"
              >
                Analytics
              </Link>
            </nav>
            <LogoutButton />
          </div>
        </div>
      </header>
      {children}
    </div>
  );
}
