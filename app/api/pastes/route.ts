import { nanoid } from "nanoid";
import kv from "@/lib/kv";

export async function POST(req: Request) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { content, ttl_seconds, max_views } = body;

  if (!content || typeof content !== "string" || content.trim() === "") {
    return Response.json({ error: "content is required" }, { status: 400 });
  }

  if (ttl_seconds !== undefined && (!Number.isInteger(ttl_seconds) || ttl_seconds < 1)) {
    return Response.json({ error: "ttl_seconds must be >= 1" }, { status: 400 });
  }

  if (max_views !== undefined && (!Number.isInteger(max_views) || max_views < 1)) {
    return Response.json({ error: "max_views must be >= 1" }, { status: 400 });
  }

  const id = nanoid(8);
  const now = Date.now();

  const expires_at_ms =
    ttl_seconds ? now + ttl_seconds * 1000 : null;

  await kv.hset(`paste:${id}`, {
    content,
    created_at_ms: now,
    expires_at_ms,
    max_views: max_views ?? null,
    views: 0,
  });

  const origin = req.headers.get("origin");

  return Response.json({
    id,
    url: `${origin}/p/${id}`,
  });
}
