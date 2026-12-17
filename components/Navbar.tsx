"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut } from "lucide-react";
import { supabase } from "@/lib/supabase";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const isAdminDashboard =
    pathname?.startsWith("/admin") && pathname !== "/admin/login";

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsOpen(false);
    router.push("/admin/login");
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-[#A0E0EF]/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
        {/* Logo KKN */}
        <Link href="/" className="flex items-center gap-2.5">
          <img
            src="/Logo.png"
            alt="Logo KKN Desa Jatimekar"
            className="h-9 w-9 rounded-full object-contain"
          />
          <div className="leading-tight">
            <span className="block text-sm font-extrabold tracking-tight text-[#1B365D]">
              Songfess <span className="text-[#005A9C]">Jatimekar</span>
            </span>
            <span className="block text-[10px] font-medium text-slate-400">
              KKN Desa Jatimekar
            </span>
          </div>
        </Link>

        {/* Menu Desktop */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-[#1B365D]/80">
          <Link href="/" className="transition hover:text-[#005A9C]">
            Beranda
          </Link>
          <Link href="/browse" className="transition hover:text-[#005A9C]">
            Cari Pesan
          </Link>
          {isAdminDashboard ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-5 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          ) : (
            <Link
              href="/submit"
              className="rounded-full bg-[#005A9C] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B365D]"
            >
              Kirim Pesan
            </Link>
          )}
        </div>

        {/* Tombol Hamburger (Mobile) */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden rounded-lg p-2 text-[#1B365D] hover:bg-[#A0E0EF]/40 transition"
          aria-label="Toggle Menu"
        >
          {isOpen ? (
            <X className="h-6 w-6 text-[#005A9C]" />
          ) : (
            <Menu className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Dropdown Menu Mobile */}
      {isOpen && (
        <div className="md:hidden border-t border-[#A0E0EF] bg-white px-4 py-4 space-y-3 shadow-sm">
          <Link
            href="/"
            onClick={() => setIsOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#1B365D] hover:bg-[#A0E0EF]/30 hover:text-[#005A9C]"
          >
            Beranda
          </Link>
          <Link
            href="/browse"
            onClick={() => setIsOpen(false)}
            className="block rounded-xl px-3 py-2.5 text-sm font-medium text-[#1B365D] hover:bg-[#A0E0EF]/30 hover:text-[#005A9C]"
          >
            Cari Pesan
          </Link>
          {isAdminDashboard ? (
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-100"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          ) : (
            <Link
              href="/submit"
              onClick={() => setIsOpen(false)}
              className="block w-full rounded-xl bg-[#005A9C] px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B365D]"
            >
              Kirim Pesan
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
