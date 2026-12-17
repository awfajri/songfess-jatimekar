"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Play, Pause, Share2, Check, Loader2, ArrowLeft } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Songfess {
  id: string;
  sender: string;
  receiver: string;
  message: string;
  track_name: string;
  artist_name: string;
  album_image_url: string;
  preview_url: string | null;
  created_at: string;
}

function MessageDetailContent() {
  const { id } = useParams();
  const [data, setData] = useState<Songfess | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copied, setCopied] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const fetchDetail = async () => {
      const { data: res } = await supabase
        .from("songfesses")
        .select("*")
        .eq("id", id)
        .eq("is_visible", true)
        .single();
      setData(res || null);
      setLoading(false);
    };
    if (id) fetchDetail();
  }, [id]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-28">
        <Loader2 className="h-8 w-8 animate-spin text-[#005A9C]" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-24 text-center">
        <p className="text-slate-600">
          Pesan tidak ditemukan atau sudah disembunyikan.
        </p>
        <Link
          href="/browse"
          className="mt-4 inline-block text-sm font-semibold text-[#005A9C] hover:underline"
        >
          ← Kembali ke Daftar Pesan
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-gradient-to-b from-[#A0E0EF]/45 to-[#A0E0EF]/15 px-4 py-12 sm:py-16">
      <div className="mx-auto max-w-xl text-center">
        {/* Kartu Putih Utama (Siap Screenshot IG Story) */}
        <div className="relative rounded-3xl border border-[#A0E0EF]/70 bg-white px-6 py-10 shadow-lg shadow-[#1B365D]/10 sm:px-10 sm:py-12">
          {/* Header: Halo, [Receiver] */}
          <h1 className="text-3xl font-semibold text-[#1B365D] sm:text-4xl">
            Halo,{" "}
            <span className="font-handwriting text-4xl font-bold text-[#005A9C] sm:text-5xl">
              {data.receiver}
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#005A9C]/80">
            Ada seseorang yang mengirimkan lagu ini untukmu. Mereka ingin kamu
            mendengarkannya—semoga kamu suka :)
          </p>

          {/* Music Player Card */}
          <div className="mx-auto mt-8 max-w-md rounded-2xl bg-gradient-to-b from-[#005A9C] to-[#60C1E5] p-4 text-left text-white shadow-lg shadow-[#005A9C]/20">
            <div className="flex items-center gap-4">
              <img
                src={data.album_image_url}
                alt={data.track_name}
                className="h-16 w-16 flex-shrink-0 rounded-xl object-cover shadow-md sm:h-20 sm:w-20"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-bold leading-snug sm:text-lg">
                  {data.track_name}
                </p>
                <p className="truncate text-xs font-medium text-[#A0E0EF] sm:text-sm">
                  {data.artist_name}
                </p>
                <span className="mt-2 inline-block rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide backdrop-blur-xs">
                  {data.preview_url
                    ? "Preview 30 Detik"
                    : "Audio tidak tersedia"}
                </span>
              </div>

              {data.preview_url && (
                <>
                  <audio
                    ref={audioRef}
                    src={data.preview_url}
                    onEnded={() => setIsPlaying(false)}
                  />
                  <button
                    onClick={togglePlay}
                    className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-white text-[#005A9C] shadow-md transition hover:scale-105 active:scale-95"
                    aria-label={isPlaying ? "Pause" : "Play"}
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    )}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Isi Pesan */}
          <div className="mx-auto mt-8 max-w-md">
            <p className="text-xs font-medium text-[#005A9C]/70">
              Ada pesan juga nih dari pengirimnya:
            </p>

            <p className="font-handwriting mt-4 whitespace-pre-line text-3xl leading-snug text-[#005A9C] sm:text-4xl">
              &ldquo;{data.message}&rdquo;
            </p>

            {/* Info Pengirim & Tanggal */}
            <div className="mt-8 space-y-1 border-t border-[#A0E0EF]/50 pt-4 text-xs text-[#1B365D]/70">
              <p>
                Dari:{" "}
                <span className="font-semibold text-[#1B365D]">
                  {data.sender}
                </span>
              </p>
              <p>
                Dikirim pada{" "}
                {new Date(data.created_at).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Elemen Dekorasi Benih */}
          <img
            src="/benih.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-5 -left-4 w-16 -rotate-12 drop-shadow-sm sm:w-20"
          />
          <img
            src="/benih.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none absolute -bottom-5 -right-4 w-16 rotate-12 scale-x-[-1] drop-shadow-sm sm:w-20"
          />
        </div>

        {/* Tombol Aksi */}
        <div className="mt-10 flex items-center justify-center gap-3">
          <Link
            href="/browse"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#A0E0EF] bg-white px-5 py-2.5 text-xs font-semibold text-[#1B365D] transition hover:bg-[#A0E0EF]/30"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali
          </Link>
          <button
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#005A9C] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#1B365D]"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" /> Link Tersalin!
              </>
            ) : (
              <>
                <Share2 className="h-3.5 w-3.5" /> Bagikan Pesan
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function MessageDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-28">
          <Loader2 className="h-8 w-8 animate-spin text-[#005A9C]" />
        </div>
      }
    >
      <MessageDetailContent />
    </Suspense>
  );
}
