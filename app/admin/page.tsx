"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  Trash2,
  Loader2,
  Search,
  Copy,
  Check,
  ExternalLink,
} from "lucide-react";
import { supabase } from "@/lib/supabase";

interface Songfess {
  id: string;
  sender: string;
  receiver: string;
  message: string;
  track_name: string;
  artist_name: string;
  is_visible: boolean;
  created_at: string;
}

type StatusFilter = "all" | "visible" | "hidden";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Songfess[]>([]);
  const [loading, setLoading] = useState(true);
  const [sevenDaysAgoTs, setSevenDaysAgoTs] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchAll = async () => {
    const { data } = await supabase
      .from("songfesses")
      .select("*")
      .order("created_at", { ascending: false });
    setMessages(data || []);
    setLoading(false);
  };

  useEffect(() => {
    let active = true;

    const checkAuth = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;
      if (!user) {
        router.replace("/admin/login");
        return;
      }
      setSevenDaysAgoTs(Date.now() - 7 * 24 * 60 * 60 * 1000);
      fetchAll();
    };
    checkAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        router.replace("/admin/login");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router]);

  const toggleVisibility = async (id: string, currentStatus: boolean) => {
    await supabase
      .from("songfesses")
      .update({ is_visible: !currentStatus })
      .eq("id", id);
    fetchAll();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Yakin ingin menghapus pesan ini secara permanen?")) return;
    await supabase.from("songfesses").delete().eq("id", id);
    fetchAll();
  };

  const handleCopyForIg = (item: Songfess) => {
    const shareUrl = `${window.location.origin}/message/${item.id}`;
    const igText = [
      `To: ${item.receiver}`,
      `"${item.message}"`,
      `From: ${item.sender}`,
      `🎵 ${item.track_name} - ${item.artist_name}`,
      `🔗 ${shareUrl}`,
    ].join("\n");

    navigator.clipboard.writeText(igText);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const weeklyCount = useMemo(() => {
    if (sevenDaysAgoTs === null) return 0;
    return messages.filter(
      (m) => new Date(m.created_at).getTime() >= sevenDaysAgoTs
    ).length;
  }, [messages, sevenDaysAgoTs]);

  const visibleCount = useMemo(
    () => messages.filter((m) => m.is_visible).length,
    [messages]
  );

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return messages.filter((item) => {
      if (statusFilter === "visible" && !item.is_visible) return false;
      if (statusFilter === "hidden" && item.is_visible) return false;
      if (!q) return true;
      return (
        item.receiver.toLowerCase().includes(q) ||
        item.sender.toLowerCase().includes(q) ||
        item.track_name.toLowerCase().includes(q) ||
        item.artist_name.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [messages, search, statusFilter]);

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Loader2 className="h-8 w-8 animate-spin text-[#005A9C]" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-140px)] bg-[#A0E0EF]/20 py-10">
      <div className="mx-auto max-w-6xl px-4">
        {/* Header Bar */}
        <div className="mb-8 rounded-2xl border border-[#A0E0EF] bg-white p-6 shadow-xs">
          <span className="inline-block rounded-full bg-[#A0E0EF]/50 px-3 py-1 text-[11px] font-semibold text-[#005A9C]">
            Panel Admin
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-[#1B365D]">
            Dashboard Moderasi Songfess
          </h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Kelola pesan masuk dan salin konten untuk dibagikan ke Instagram.
          </p>
        </div>

        {/* Statistik */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#A0E0EF] bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              Total Semua Pesan
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#005A9C]">
              {messages.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#A0E0EF] bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              7 Hari Terakhir
            </p>
            <p className="mt-1 text-3xl font-extrabold text-[#1B365D]">
              {weeklyCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#A0E0EF] bg-white p-5 shadow-xs">
            <p className="text-xs font-medium text-slate-500">
              Pesan Aktif (Tampil)
            </p>
            <p className="mt-1 text-3xl font-extrabold text-emerald-600">
              {visibleCount}
            </p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pengirim, penerima, lagu, atau isi pesan..."
              className="w-full rounded-xl border border-[#A0E0EF] bg-white py-2.5 pr-4 pl-10 text-sm text-[#1B365D] focus:border-[#005A9C] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            {(
              [
                { key: "all", label: "Semua" },
                { key: "visible", label: "Tampil" },
                { key: "hidden", label: "Disembunyikan" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  statusFilter === tab.key
                    ? "bg-[#005A9C] text-white"
                    : "border border-[#A0E0EF] bg-white text-[#1B365D] hover:bg-[#A0E0EF]/30"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tabel Pesan */}
        <div className="overflow-x-auto rounded-2xl border border-[#A0E0EF] bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#A0E0EF] bg-[#A0E0EF]/20 text-xs uppercase tracking-wider text-[#1B365D]/70">
              <tr>
                <th className="px-4 py-3.5">Tanggal</th>
                <th className="px-4 py-3.5">Pengirim</th>
                <th className="px-4 py-3.5">Penerima</th>
                <th className="px-4 py-3.5">Lagu</th>
                <th className="px-4 py-3.5">Isi Pesan</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredMessages.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-sm text-slate-500"
                  >
                    Tidak ada pesan yang sesuai dengan filter saat ini.
                  </td>
                </tr>
              ) : (
                filteredMessages.map((item) => (
                  <tr
                    key={item.id}
                    className="align-top transition hover:bg-[#A0E0EF]/15"
                  >
                    <td className="px-4 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(item.created_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-[#1B365D] whitespace-nowrap">
                      {item.sender}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#005A9C] whitespace-nowrap">
                      {item.receiver}
                    </td>
                    <td className="px-4 py-3.5 text-xs min-w-[160px]">
                      <p className="font-semibold text-[#1B365D]">
                        {item.track_name}
                      </p>
                      <p className="text-slate-500">{item.artist_name}</p>
                    </td>
                    <td className="px-4 py-3.5 min-w-[240px] max-w-sm">
                      <p className="line-clamp-3 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                        {item.message}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          item.is_visible
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {item.is_visible ? "Tampil" : "Disembunyikan"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleCopyForIg(item)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#A0E0EF]/50 px-2.5 py-1.5 text-xs font-semibold text-[#005A9C] transition hover:bg-[#A0E0EF]"
                          title="Salin format pesan untuk Instagram"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="h-3.5 w-3.5" /> Tersalin
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" /> Salin IG
                            </>
                          )}
                        </button>
                        <Link
                          href={`/message/${item.id}`}
                          target="_blank"
                          className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 transition hover:bg-slate-50 hover:text-[#005A9C]"
                          title="Buka halaman detail untuk screenshot IG Story"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          onClick={() =>
                            toggleVisibility(item.id, item.is_visible)
                          }
                          className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-700 transition hover:bg-slate-100"
                          title={
                            item.is_visible
                              ? "Sembunyikan pesan"
                              : "Tampilkan pesan"
                          }
                        >
                          {item.is_visible ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-600 transition hover:bg-red-100"
                          title="Hapus permanen"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
