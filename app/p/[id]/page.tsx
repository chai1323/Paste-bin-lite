import kv from "@/lib/kv";

export default async function PastePage({ params }: { params: { id: string } }) {
  const key = `paste:${params.id}`;
  const paste = await kv.hgetall<any>(key);

  if (!paste) {
    return <h1>404 - Paste not found</h1>;
  }

  const now = Date.now();

  if (
    (paste.expires_at_ms && now >= Number(paste.expires_at_ms)) ||
    (paste.max_views !== null && Number(paste.views) >= Number(paste.max_views))
  ) {
    return <h1>404 - Paste unavailable</h1>;
  }

  await kv.hincrby(key, "views", 1);

  return (
    <main style={{ padding: 20 }}>
      <h1>Paste</h1>
      <pre>{paste.content}</pre>
    </main>
  );
}
