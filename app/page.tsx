import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Send, Search, Disc3, ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import RecentSongfessSlider, {
  type SongfessItem,
} from "@/components/RecentSongfessSlider";

async function RecentSongfessSection() {
  await connection();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data: recentMessages } = await supabase
    .from("songfesses")
    .select(
      "id, sender, receiver, message, track_name, artist_name, album_image_url, created_at",
    )
    .eq("is_visible", true)
    .gte("created_at", sevenDaysAgo.toISOString())
    .order("created_at", { ascending: false })
    .limit(12);

  const items = (recentMessages ?? []) as SongfessItem[];

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
        <p className="text-slate-600">
          Belum ada pesan masuk minggu ini. Jadilah yang pertama mengirim
          songfess!
        </p>
        <Link
          href="/submit"
          className="mt-4 inline-block rounded-xl bg-[#005A9C] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1B365D]"
        >
          Kirim Sekarang
        </Link>
      </div>
    );
  }

  return <RecentSongfessSlider items={items} />;
}

function RecentSongfessSkeleton() {
  return (
    <div className="flex gap-5 overflow-hidden pb-4">
      {[1, 2, 3].map((idx) => (
        <div
          key={idx}
          className="h-56 min-w-[290px] flex-shrink-0 animate-pulse rounded-2xl border border-slate-200 bg-slate-50 p-5"
        />
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="bg-white">
      {/* 1. HERO SECTION */}
      <section className="relative flex min-h-[460px] items-center justify-center overflow-hidden px-4 py-16 text-center sm:min-h-[520px] lg:min-h-[580px]">
        {/* Dekorasi Benih & Cahaya */}
        <img
          src="/benih.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-8 left-4 w-14 -rotate-12 opacity-80 drop-shadow-xs sm:top-14 sm:left-12 sm:w-20 lg:left-24 lg:w-24"
        />
        <img
          src="/cahaya.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-8 right-4 w-14 opacity-80 drop-shadow-xs sm:top-12 sm:right-14 sm:w-20 lg:right-28 lg:w-24"
        />
        <img
          src="/cahaya.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute bottom-8 left-4 w-12 rotate-12 opacity-75 drop-shadow-xs sm:bottom-12 sm:left-14 sm:w-16 lg:left-28 lg:w-20"
        />
        <img
          src="/benih.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute right-4 bottom-8 w-14 rotate-12 scale-x-[-1] opacity-80 drop-shadow-xs sm:right-12 sm:bottom-14 sm:w-20 lg:right-24 lg:w-24"
        />

        <div className="relative z-10 mx-auto max-w-4xl">
          <h1 className="text-4xl font-extrabold tracking-tight text-[#1B365D] sm:text-5xl md:text-6xl">
            Titipkan Cerita,{" "}
            <span className="text-[#005A9C]">Lewat Alunan Nada.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
            Punya pesan yang belum sempat terucap untuk anak KKN Desa Jatimekar?
            Pilih satu lagu yang paling pas, tuliskan pesanmu, dan biarkan mereka
            menemukannya di sini.
          </p>

          {/* 2 CTA BUTTONS */}
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#005A9C] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1B365D] sm:w-auto"
            >
              Tell Your Story
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/browse"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#A0E0EF]/60 px-7 py-3.5 text-sm font-semibold text-[#1B365D] transition hover:bg-[#A0E0EF] sm:w-auto"
            >
              Browse Your Message
            </Link>
          </div>
        </div>
      </section>

      {/* 2. SECTION CARD FITUR */}
      <section className="border-y border-[#A0E0EF]/50 bg-[#A0E0EF]/15 py-16">
        <div className="mx-auto max-w-5xl px-4">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-[#1B365D] sm:text-3xl">
              Bagaimana Cara Kerjanya?
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Tiga langkah sederhana untuk berbagi kenangan di Jatimekar.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {/* Card 1: Clickable -> /submit */}
            <Link
              href="/submit"
              className="group rounded-2xl border border-[#A0E0EF]/60 bg-white p-6 shadow-xs transition hover:border-[#60C1E5] hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#A0E0EF]/50 text-[#005A9C] transition group-hover:bg-[#005A9C] group-hover:text-white">
                <Send className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-[#1B365D] transition group-hover:text-[#005A9C]">
                Kirim Pesanmu
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Pilih lagu yang paling mewakili perasaanmu, lalu tuliskan pesan
                hangat untuk seseorang di KKN Desa Jatimekar—atau simpan sebagai
                kenangan manis selama di Jatiluhur.
              </p>
            </Link>

            {/* Card 2: Clickable -> /browse */}
            <Link
              href="/browse"
              className="group rounded-2xl border border-[#A0E0EF]/60 bg-white p-6 shadow-xs transition hover:border-[#60C1E5] hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#A0E0EF]/50 text-[#005A9C] transition group-hover:bg-[#005A9C] group-hover:text-white">
                <Search className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-[#1B365D] transition group-hover:text-[#005A9C]">
                Cari Pesanmu
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Penasaran ada yang diam-diam mengirim lagu untukmu? Ketik namamu
                di sini dan temukan pesan-pesan tulus yang mungkin ditujukan
                khusus untukmu.
              </p>
            </Link>

            {/* Card 3: Non-Clickable */}
            <div className="cursor-default rounded-2xl border border-[#A0E0EF]/60 bg-white p-6 shadow-xs">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#A0E0EF]/50 text-[#005A9C]">
                <Disc3 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-[#1B365D]">
                Dengarkan Ceritanya
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Ketuk kartu pesan mana saja untuk membaca cerita lengkap di
                baliknya, sembari mendengarkan alunan lagu yang merangkum setiap
                momen di Jatimekar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. SECTION RECENT SONGFESS (CARD SLIDER 7 HARI TERAKHIR) */}
      <section className="mx-auto max-w-5xl px-4 py-16">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#1B365D] sm:text-3xl">
              Pesan Terbaru Minggu Ini
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Cerita dan lagu yang baru saja dikirim dalam 7 hari terakhir.
            </p>
          </div>
          <Link
            href="/browse"
            className="hidden items-center gap-1 text-sm font-semibold text-[#005A9C] hover:underline sm:inline-flex"
          >
            Lihat Semua <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense fallback={<RecentSongfessSkeleton />}>
          <RecentSongfessSection />
        </Suspense>
      </section>
    </div>
  );
}
