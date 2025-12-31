import { kv } from "@vercel/kv";
import { Paste } from "@/types/paste";

const redisKey = (id: string) => `paste:${id}`;

export async function createPaste(paste: Paste): Promise<void> {
  await kv.hset(redisKey(paste.id), {
    content: paste.content,
    createdAt: paste.createdAt,
    expiresAt: paste.expiresAt,
    maxViews: paste.maxViews,
    views: paste.views,
  });
}

export async function findPaste(id: string): Promise<Paste | null> {
  const data = await kv.hgetall<any>(redisKey(id));
  if (!data) return null;

  return {
    id,
    content: data.content,
    createdAt: Number(data.createdAt),
    expiresAt: data.expiresAt !== null ? Number(data.expiresAt) : null,
    maxViews: data.maxViews !== null ? Number(data.maxViews) : null,
    views: Number(data.views),
  };
}

export async function incrementViewCount(id: string): Promise<number> {
  return kv.hincrby(redisKey(id), "views", 1);
}
