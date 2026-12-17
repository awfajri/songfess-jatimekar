import type { Metadata } from "next";
import { Suspense } from "react";
import { Caveat } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-caveat",
});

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
    <html lang="id" className={caveat.variable}>
      <head>
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700,900&display=swap"
        />
      </head>
      <body className="font-sans min-h-screen bg-white text-[#1B365D] antialiased flex flex-col">
        <Suspense
          fallback={
            <div className="h-[69px] border-b border-[#A0E0EF]/70 bg-white/85" />
          }
        >
          <Navbar />
        </Suspense>
        <main className="flex-1">{children}</main>
        <footer className="bg-[#005A9C] text-white">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row">
            <div className="text-center sm:text-left">
              <p className="text-sm font-bold tracking-tight">
                Songfess KKN Desa Jatimekar
              </p>
              <p className="mt-1 text-xs text-[#A0E0EF]">
                Kecamatan Jatiluhur, Kabupaten Purwakarta
              </p>
            </div>

            <a
              href="https://www.instagram.com/kkn.jatimekarunsika/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-white hover:text-[#005A9C]"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
              @kkn.jatimekarunsika
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}
