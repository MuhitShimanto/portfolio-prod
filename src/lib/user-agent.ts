export interface ParsedUserAgent {
  browser: string;
  browserVersion: string | null;
  os: string;
}

const BOT_RE =
  /bot|crawl|spider|slurp|curl|wget|python-requests|headless|lighthouse|bingpreview|facebookexternalhit/i;

function detectBrowser(ua: string): { browser: string; browserVersion: string | null } {
  if (BOT_RE.test(ua)) {
    return { browser: "Bot", browserVersion: null };
  }

  const edge = ua.match(/(?:Edg|EdgA|EdgiOS)\/(\d+)/);
  if (edge) return { browser: "Edge", browserVersion: edge[1] ?? null };

  const opera = ua.match(/(?:OPR|Opera)\/(\d+)/);
  if (opera) return { browser: "Opera", browserVersion: opera[1] ?? null };

  const samsung = ua.match(/SamsungBrowser\/(\d+)/);
  if (samsung) return { browser: "Samsung Internet", browserVersion: samsung[1] ?? null };

  const firefox = ua.match(/(?:Firefox|FxiOS)\/(\d+)/);
  if (firefox) return { browser: "Firefox", browserVersion: firefox[1] ?? null };

  const chrome = ua.match(/(?:Chrome|CriOS)\/(\d+)/);
  if (chrome) return { browser: "Chrome", browserVersion: chrome[1] ?? null };

  if (/Safari/i.test(ua) && !/Chrome|CriOS/i.test(ua)) {
    const safari = ua.match(/Version\/(\d+)/);
    return { browser: "Safari", browserVersion: safari?.[1] ?? null };
  }

  return { browser: "Other", browserVersion: null };
}

function detectOs(ua: string): string {
  if (/Windows NT/i.test(ua)) return "Windows";
  // Check iOS before macOS since iOS UAs often contain "like Mac OS X"
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS";
  if (/Mac OS X|Macintosh/i.test(ua)) return "macOS";
  // Check Android before Linux since Android UAs contain "Linux"
  if (/Android/i.test(ua)) return "Android";
  if (/CrOS/i.test(ua)) return "ChromeOS";
  if (/Linux/i.test(ua)) return "Linux";
  return "Other";
}

export function parseUserAgent(ua: string | null): ParsedUserAgent {
  if (!ua || !ua.trim()) {
    return { browser: "Other", browserVersion: null, os: "Other" };
  }

  const { browser, browserVersion } = detectBrowser(ua);
  const os = detectOs(ua);
  return { browser, browserVersion, os };
}
