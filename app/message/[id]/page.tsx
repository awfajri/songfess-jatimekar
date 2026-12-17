"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Play, Pause, Share2, Check, Loader2 } from "lucide-react";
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

export default function MessageDetailPage() {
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
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <p className="text-slate-600">
          Pesan tidak ditemukan atau sudah disembunyikan.
        </p>
        <Link
          href="/browse"
          className="mt-4 inline-block text-sm font-semibold text-blue-600 hover:underline"
        >
          ← Kembali ke Daftar Pesan
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Link
        href="/browse"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-blue-600 transition"
      >
        <ArrowLeft className="h-4 w-4" /> Kembali ke Daftar Pesan
      </Link>

      {/* Kartu Utama (Siap di-screenshot untuk IG Story) */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-blue-600">
          Songfess KKN Jatimekar
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          Untuk {data.receiver}
        </h1>

        {/* Custom Audio Player */}
        <div className="mt-6 flex items-center gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
          <img
            src={data.album_image_url}
            alt={data.track_name}
            className="h-16 w-16 rounded-xl object-cover shadow-xs flex-shrink-0"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-slate-900">
              {data.track_name}
            </p>
            <p className="truncate text-xs text-slate-600">
              {data.artist_name}
            </p>
            <p className="mt-1 text-[11px] text-blue-600 font-medium">
              {data.preview_url
                ? "Preview 30 detik"
                : "Preview audio tidak tersedia"}
            </p>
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
                className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full bg-blue-600 text-white shadow-sm transition hover:bg-blue-700"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5" />
                ) : (
                  <Play className="h-5 w-5 ml-0.5" />
                )}
              </button>
            </>
          )}
        </div>

        {/* Isi Pesan */}
        <div className="mt-6 rounded-2xl bg-slate-50 p-5">
          <p className="whitespace-pre-line text-base leading-relaxed text-slate-800">
            &ldquo;{data.message}&rdquo;
          </p>
        </div>

        {/* Footer Kartu */}
        <div className="mt-6 flex items-center justify-between text-xs text-slate-500">
          <span>
            Dari: <strong className="text-slate-700">{data.sender}</strong>
          </span>
          <span>
            {new Date(data.created_at).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </span>
        </div>
      </div>

      {/* Tombol Share Link */}
      <button
        onClick={handleCopyLink}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-200 bg-white py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4" /> Link Tersalin!
          </>
        ) : (
          <>
            <Share2 className="h-4 w-4" /> Salin Link Pesan
          </>
        )}
      </button>
    </div>
  );
}
