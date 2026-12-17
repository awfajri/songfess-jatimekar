import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q");

  if (!query || query.trim().length < 2) {
    return NextResponse.json({ results: [] });
  }

  try {
    const res = await fetch(
      `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&entity=song&limit=5&country=ID`,
    );
    const data = await res.json();

    const tracks = (data.results || []).map((item: any) => ({
      track_id: String(item.trackId),
      track_name: item.trackName,
      artist_name: item.artistName,
      // Ubah ukuran cover dari 100x100 menjadi 600x600 agar tajam
      album_image_url: item.artworkUrl100?.replace("100x100", "600x600") || "",
      preview_url: item.previewUrl || null,
    }));

    return NextResponse.json({ results: tracks });
  } catch (error) {
    return NextResponse.json(
      { error: "Gagal mengambil data lagu" },
      { status: 500 },
    );
  }
}
