"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Clock, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Songfess {
  id: string;
  sender: string;
  receiver: string;
  message: string;
  track_name: string;
  artist_name: string;
  album_image_url: string;
  created_at: string;
}

export default function BrowsePage() {
  const [messages, setMessages] = useState<Songfess[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMessages = async () => {
      setLoading(true);
      let query = supabase
        .from("songfesses")
        .select("*")
        .eq("is_visible", true)
        .order("created_at", { ascending: false });

      if (search.trim()) {
        query = query.ilike("receiver", `%${search.trim()}%`);
      }

      const { data } = await query;
      setMessages(data || []);
      setLoading(false);
    };

    const timer = setTimeout(fetchMessages, 300);
    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900">
          Browse Your Message
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Cari namamu atau nama temanmu untuk melihat pesan yang tersimpan.
        </p>
      </div>

      {/* Search Bar */}
      <div className="mx-auto max-w-md relative mb-10">
        <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Cari berdasarkan nama penerima..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-[#1B365D] focus:border-[#005A9C] focus:bg-white focus:outline-none"
        />
      </div>

      {/* Grid Pesan */}
      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-[#005A9C]" />
        </div>
      ) : messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center">
          <p className="text-slate-600">
            Yah, belum ada pesan untuk nama tersebut. Coba ketik nama panggilan
            lain, ya!
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {messages.map((item) => (
            <Link
              key={item.id}
              href={`/message/${item.id}`}
              className="flex flex-col justify-between rounded-2xl border border-[#A0E0EF]/60 bg-white p-5 shadow-xs transition hover:border-[#60C1E5] hover:shadow-md"
            >
              <div>
                <div className="flex items-center gap-3 rounded-xl bg-[#A0E0EF]/35 p-2.5 mb-4">
                  <img
                    src={item.album_image_url}
                    alt={item.track_name}
                    className="h-11 w-11 rounded-lg object-cover flex-shrink-0"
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

                <p className="text-xs font-semibold text-[#005A9C]">
                  To: {item.receiver}
                </p>
                <p className="mt-2 line-clamp-3 text-sm text-slate-700 leading-relaxed">
                  &ldquo;{item.message}&rdquo;
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-400">
                <span className="truncate max-w-[140px]">
                  From: {item.sender}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {new Date(item.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
