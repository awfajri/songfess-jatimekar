import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Send, Search, Disc3, ArrowRight, Clock } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface SongfessItem {
  id: string;
  sender: string;
  receiver: string;
  message: string;
  track_name: string;
  artist_name: string;
  album_image_url: string;
  created_at: string;
}

async function RecentSongfessSlider() {
  await connection();

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const { data: recentMessages } = await supabase
    .from("songfesses")
    .select(
      "id, sender, receiver, message, track_name, artist_name, album_image_url, created_at"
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
          className="mt-4 inline-block rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Kirim Sekarang
        </Link>
      </div>
    );
  }

  return (
    <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory">
      {items.map((item) => (
        <Link
          key={item.id}
          href={`/message/${item.id}`}
          className="min-w-[290px] max-w-[310px] snap-start flex-shrink-0 flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md"
        >
          <div>
            {/* Info Lagu */}
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-blue-50/70 p-2.5">
              <img
                src={item.album_image_url}
                alt={item.track_name}
                className="h-11 w-11 flex-shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-slate-900">
                  {item.track_name}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {item.artist_name}
                </p>
              </div>
            </div>

            {/* Penerima & Potongan Pesan */}
            <p className="text-xs font-semibold text-blue-600">
              To: {item.receiver}
            </p>
            <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-700">
              &ldquo;{item.message}&rdquo;
            </p>
          </div>

          {/* Footer Kartu */}
          <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400">
            <span className="max-w-[140px] truncate">From: {item.sender}</span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {new Date(item.created_at).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
              })}
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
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
      <section className="mx-auto max-w-4xl px-4 pt-16 pb-14 text-center sm:pt-24 sm:pb-20">
        <span className="mb-6 inline-block rounded-full border border-blue-100 bg-blue-50 px-4 py-1.5 text-xs font-semibold tracking-wide text-blue-600">
          KKN Desa Jatimekar • Jatiluhur, Purwakarta
        </span>
        <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
          Titipkan Cerita,{" "}
          <span className="text-blue-600">Lewat Alunan Nada.</span>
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
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:w-auto"
          >
            Tell Your Story
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/browse"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white px-7 py-3.5 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 sm:w-auto"
          >
            Browse Your Message
          </Link>
        </div>
      </section>

      {/* 2. SECTION CARD FITUR */}
      <section className="border-y border-slate-100 bg-slate-50/80 py-16">
        <div className="mx-auto max-w-5xl px-4">
          <div className="mb-10 text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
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
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-blue-300 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                <Send className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 transition group-hover:text-blue-600">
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
              className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:border-blue-300 hover:shadow-md"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                <Search className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 transition group-hover:text-blue-600">
                Cari Pesanmu
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Penasaran ada yang diam-diam mengirim lagu untukmu? Ketik namamu
                di sini dan temukan pesan-pesan tulus yang mungkin ditujukan
                khusus untukmu.
              </p>
            </Link>

            {/* Card 3: Non-Clickable */}
            <div className="cursor-default rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Disc3 className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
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
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Pesan Terbaru Minggu Ini
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Cerita dan lagu yang baru saja dikirim dalam 7 hari terakhir.
            </p>
          </div>
          <Link
            href="/browse"
            className="hidden items-center gap-1 text-sm font-semibold text-blue-600 hover:underline sm:inline-flex"
          >
            Lihat Semua <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <Suspense fallback={<RecentSongfessSkeleton />}>
          <RecentSongfessSlider />
        </Suspense>
      </section>
    </div>
  );
}
