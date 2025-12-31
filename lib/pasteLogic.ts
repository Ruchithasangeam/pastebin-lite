import { Paste } from "@/types/paste";

export type PasteState =
  | "AVAILABLE"
  | "EXPIRED_BY_TTL"
  | "EXCEEDED_VIEW_LIMIT";

export function getPasteState(
  paste: Paste,
  now: number
): PasteState {
  if (paste.expiresAt !== null && now >= paste.expiresAt) {
    return "EXPIRED_BY_TTL";
  }

  if (
    paste.maxViews !== null &&
    paste.views >= paste.maxViews
  ) {
    return "EXCEEDED_VIEW_LIMIT";
  }

  return "AVAILABLE";
}
