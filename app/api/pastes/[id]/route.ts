import kv from "@/lib/kv";
import { nowMs } from "@/lib/time";

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  const key = `paste:${params.id}`;
  const paste = await kv.hgetall<any>(key);

  if (!paste) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }

  const now = nowMs(req);

  if (paste.expires_at_ms && now >= Number(paste.expires_at_ms)) {
    return Response.json({ error: "Expired" }, { status: 404 });
  }

  if (paste.max_views !== null && Number(paste.views) >= Number(paste.max_views)) {
    return Response.json({ error: "View limit exceeded" }, { status: 404 });
  }

  await kv.hincrby(key, "views", 1);

  const remaining_views =
    paste.max_views === null
      ? null
      : Number(paste.max_views) - (Number(paste.views) + 1);

  return Response.json({
    content: paste.content,
    remaining_views,
    expires_at: paste.expires_at_ms
      ? new Date(Number(paste.expires_at_ms)).toISOString()
      : null,
  });
}
