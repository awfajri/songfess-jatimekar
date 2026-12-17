"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Clock } from "lucide-react";

export interface SongfessItem {
  id: string;
  sender: string;
  receiver: string;
  message: string;
  track_name: string;
  artist_name: string;
  album_image_url: string;
  created_at: string;
}

export default function RecentSongfessSlider({
  items,
}: {
  items: SongfessItem[];
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [isPaused, setIsPaused] = useState(false);

  const shouldLoop = items.length > 1;
  const displayItems = shouldLoop ? [...items, ...items] : items;

  useEffect(() => {
    if (!shouldLoop) return;
    const el = scrollRef.current;
    if (!el) return;

    let animationId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const delta = now - lastTime;
      lastTime = now;

      if (!isPaused) {
        el.scrollLeft += delta * 0.045;
        const halfWidth = el.scrollWidth / 2;
        if (halfWidth > 0 && el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        }
      }

      animationId = requestAnimationFrame(step);
    };

    animationId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationId);
  }, [isPaused, shouldLoop]);

  return (
    <div
      ref={scrollRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
      className="flex gap-5 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {displayItems.map((item, idx) => (
        <Link
          key={`${item.id}-${idx}`}
          href={`/message/${item.id}`}
          className="min-w-[290px] max-w-[310px] flex-shrink-0 flex flex-col justify-between rounded-2xl border border-[#A0E0EF]/60 bg-white p-5 shadow-xs transition hover:border-[#60C1E5] hover:shadow-md"
        >
          <div>
            {/* Info Lagu */}
            <div className="mb-4 flex items-center gap-3 rounded-xl bg-[#A0E0EF]/35 p-2.5">
              <img
                src={item.album_image_url}
                alt={item.track_name}
                className="h-11 w-11 flex-shrink-0 rounded-lg object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#1B365D]">
                  {item.track_name}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {item.artist_name}
                </p>
              </div>
            </div>

            {/* Penerima & Potongan Pesan */}
            <p className="text-xs font-semibold text-[#005A9C]">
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
