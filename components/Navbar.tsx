import Link from "next/link";
import { Music } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold text-slate-900"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Music className="h-5 w-5" />
          </span>
          <span>
            Songfess <span className="text-blue-600">Jatimekar</span>
          </span>
        </Link>

        <div className="flex items-center gap-5 text-sm font-medium text-slate-600">
          <Link href="/" className="transition hover:text-blue-600">
            Beranda
          </Link>
          <Link href="/browse" className="transition hover:text-blue-600">
            Cari Pesan
          </Link>
          <Link
            href="/submit"
            className="rounded-lg bg-blue-600 px-4 py-2 text-white transition hover:bg-blue-700"
          >
            Kirim Pesan
          </Link>
        </div>
      </div>
    </nav>
  );
}
