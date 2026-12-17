import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Songfess KKN Desa Jatimekar",
  description:
    "Titipkan cerita lewat alunan nada untuk KKN Desa Jatimekar, Jatiluhur, Purwakarta.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full">
      <body
        className={`${jakarta.className} min-h-screen bg-white text-slate-900 antialiased flex flex-col`}
      >
        <Navbar />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 bg-slate-50 py-8 text-center text-sm text-slate-500">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 sm:flex-row">
            <p>
              Dibuat dengan sepenuh hati untuk kenangan KKN Desa Jatimekar,
              Jatiluhur, Purwakarta.
            </p>
            <Link
              href="/admin/login"
              className="text-xs text-slate-400 transition hover:text-blue-600"
            >
              Admin Login
            </Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
