/**
 * Normalizes WhatsApp input (full URL or raw phone number) into a safe wa.me link.
 */
export function normalizeWhatsappUrl(
  raw: string | null | undefined,
  recipientName?: string
): string {
  const trimmed = raw?.trim();
  if (!trimmed) return "https://wa.me/";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  const digits = trimmed.replace(/\D/g, "");
  if (!digits) return "https://wa.me/";

  const greeting = `Hi ${recipientName?.trim() || "there"}, I saw your portfolio and would love to connect.`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(greeting)}`;
}

/**
 * Normalizes Messenger input (full URL or username/handle) into an m.me link.
 */
export function normalizeMessengerUrl(raw: string | null | undefined): string {
  const trimmed = raw?.trim();
  if (!trimmed) return "https://m.me/";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;

  const handle = trimmed.replace(/^[@/]+/, "");
  if (!handle) return "https://m.me/";
  return `https://m.me/${handle}`;
}
