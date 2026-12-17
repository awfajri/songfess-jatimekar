"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Music, X, CheckCircle2, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Track {
  track_id: string;
  track_name: string;
  artist_name: string;
  album_image_url: string;
  preview_url: string | null;
}

export default function SubmitPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Track[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);

  const [sender, setSender] = useState("");
  const [receiver, setReceiver] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  useEffect(() => {
    if (query.trim().length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(
          `/api/music/search?q=${encodeURIComponent(query)}`,
          { signal: controller.signal },
        );
        const data = await res.json();
        setResults(data.results || []);
      } catch (err) {
        if ((err as Error).name !== "AbortError") {
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsSearching(false);
        }
      }
    }, 400);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedTrack) {
      setError("Pilih satu lagu terlebih dahulu ya!");
      return;
    }
    if (!receiver.trim() || !message.trim()) {
      setError("Nama penerima dan pesan wajib diisi.");
      return;
    }

    setIsSubmitting(true);
    const { data, error: dbError } = await supabase
      .from("songfesses")
      .insert([
        {
          sender: sender.trim() || "Anonim",
          receiver: receiver.trim(),
          message: message.trim(),
          track_id: selectedTrack.track_id,
          track_name: selectedTrack.track_name,
          artist_name: selectedTrack.artist_name,
          album_image_url: selectedTrack.album_image_url,
          preview_url: selectedTrack.preview_url,
        },
      ])
      .select("id")
      .single();

    setIsSubmitting(false);

    if (dbError) {
      console.error("Supabase Error:", dbError);
      setError(`Gagal mengirim pesan: ${dbError.message}`);
      return;
    }

    setSubmittedId(data.id);
  };

  if (submittedId) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-3xl border border-blue-100 bg-blue-50/50 p-8">
          <CheckCircle2 className="mx-auto h-14 w-14 text-blue-600" />
          <h1 className="mt-4 text-2xl font-bold text-slate-900">
            Pesanmu Berhasil Terkirim!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Terima kasih sudah berbagi cerita. Semoga pesan dan lagumu sampai ke
            orang yang tepat.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href={`/message/${submittedId}`}
              className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Lihat Pesanmu
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedId(null);
                setSelectedTrack(null);
                setQuery("");
                setSender("");
                setReceiver("");
                setMessage("");
              }}
              className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Kirim Pesan Lain
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold text-slate-900">
          Tell Your Story
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Kirimkan lagu dan pesan spesialmu. Identitasmu aman jika ingin tetap
          anonim.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        {/* 1. SEARCH BAR MUSIK */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-800">
            Pilih Lagu <span className="text-red-500">*</span>
          </label>

          {selectedTrack ? (
            <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 p-3">
              <div className="flex min-w-0 items-center gap-3">
                <img
                  src={selectedTrack.album_image_url}
                  alt={selectedTrack.track_name}
                  className="h-12 w-12 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {selectedTrack.track_name}
                  </p>
                  <p className="truncate text-xs text-slate-600">
                    {selectedTrack.artist_name}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setSelectedTrack(null);
                  setQuery("");
                  setResults([]);
                }}
                className="ml-2 rounded-lg p-1.5 text-slate-500 transition hover:bg-blue-100 hover:text-blue-700"
                title="Ganti Lagu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="relative">
              <div className="relative">
                <Search className="absolute top-3.5 left-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    const value = e.target.value;
                    setQuery(value);
                    if (value.trim().length < 2) {
                      setResults([]);
                      setIsSearching(false);
                    }
                  }}
                  placeholder="Ketik judul lagu atau penyanyi... (cth: Tulus - Monokrom)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pr-10 pl-10 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
                />
                {isSearching && (
                  <Loader2 className="absolute top-3.5 right-3.5 h-4 w-4 animate-spin text-blue-600" />
                )}
              </div>

              {results.length > 0 && (
                <div className="absolute z-20 mt-2 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                  {results.map((track) => (
                    <button
                      key={track.track_id}
                      type="button"
                      onClick={() => {
                        setSelectedTrack(track);
                        setResults([]);
                      }}
                      className="flex w-full items-center gap-3 border-b border-slate-100 p-3 text-left transition last:border-none hover:bg-blue-50"
                    >
                      <img
                        src={track.album_image_url}
                        alt={track.track_name}
                        className="h-10 w-10 flex-shrink-0 rounded-md object-cover"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {track.track_name}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {track.artist_name}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. SENDER */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-800">
            Dari (Pengirim)
          </label>
          <input
            type="text"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            placeholder="Namamu, inisial, atau kosongkan untuk Anonim"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* 3. RECEIVER */}
        <div>
          <label className="mb-2 block text-sm font-semibold text-slate-800">
            Untuk (Penerima) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            value={receiver}
            onChange={(e) => setReceiver(e.target.value)}
            placeholder="Ketik nama tujuan pesan (cth: Kak Budi / Anak KKN Jatimekar)"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* 4. MESSAGES */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-semibold text-slate-800">
              Pesanmu <span className="text-red-500">*</span>
            </label>
            <span className="text-xs text-slate-400">{message.length}/500</span>
          </div>
          <textarea
            required
            maxLength={500}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Tuliskan cerita, ucapan terima kasih, atau pesan rahasiamu di sini..."
            className="w-full resize-none rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-900 focus:border-blue-500 focus:bg-white focus:outline-none"
          />
        </div>

        {/* 5. BUTTON SUBMIT */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Mengirim...
            </>
          ) : (
            <>
              <Music className="h-4 w-4" /> Kirim Songfess
            </>
          )}
        </button>
      </form>
    </div>
  );
}
