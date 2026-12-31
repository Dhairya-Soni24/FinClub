// scripts/fetch-news.mjs
// Fetches public finance RSS/Atom feeds and stores deduplicated headlines
// in Supabase (`public.market_news`). Zero external dependencies (Node 20+).
//
// Usage:
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/fetch-news.mjs
//   node scripts/fetch-news.mjs --dry-run

const SUPABASE_URL = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const DRY_RUN = process.argv.includes("--dry-run");
const MAX_PER_FEED = 10;
const RETENTION_DAYS = 30;
const FETCH_TIMEOUT_MS = 12_000;

export const FEEDS = [
  // Direct publisher RSS feeds (6)
  {
    source: "Economic Times",
    category: "Markets",
    url: "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms",
  },
  {
    source: "LiveMint",
    category: "India",
    url: "https://www.livemint.com/rss/markets",
  },
  {
    source: "Moneycontrol",
    category: "India",
    url: "https://www.moneycontrol.com/rss/latestnews.xml",
  },
  {
    source: "RBI Press Releases",
    category: "Macro",
    url: "https://www.rbi.org.in/pressreleases_rss.xml",
  },
  {
    source: "CNBC",
    category: "Global",
    url: "https://search.cnbc.com/rs/search/combinedcms/view.xml?partnerId=wrss01&id=100003114",
  },
  {
    source: "Yahoo Finance",
    category: "Global",
    url: "https://feeds.finance.yahoo.com/rss/2.0/headline?s=%5EGSPC&region=US&lang=en-US",
  },

  // Google News RSS topic feeds (4) — free keyword feeds, zero API key needed
  {
    source: "Google News · India Markets",
    category: "India",
    isGoogleNews: true,
    url: "https://news.google.com/rss/search?q=Sensex+OR+Nifty+50+OR+%22India+economy%22+when:2d&hl=en-IN&gl=IN&ceid=IN:en",
  },
  {
    source: "Google News · Macro",
    category: "Macro",
    isGoogleNews: true,
    url: "https://news.google.com/rss/search?q=%22RBI+repo+rate%22+OR+%22India+inflation%22+OR+%22Federal+Reserve%22+when:3d&hl=en-IN&gl=IN&ceid=IN:en",
  },
  {
    source: "Google News · Startups",
    category: "Startups",
    isGoogleNews: true,
    url: "https://news.google.com/rss/search?q=%22India+startup%22+funding+OR+%22India+IPO%22+when:3d&hl=en-IN&gl=IN&ceid=IN:en",
  },
  {
    source: "Google News · Crypto",
    category: "Crypto",
    isGoogleNews: true,
    url: "https://news.google.com/rss/search?q=Bitcoin+OR+%22crypto+regulation+India%22+OR+Ethereum+when:3d&hl=en-IN&gl=IN&ceid=IN:en",
  },
];

function decodeEntities(input = "") {
  const named = {
    "&amp;": "&",
    "&lt;": "<",
    "&gt;": ">",
    "&quot;": '"',
    "&apos;": "'",
    "&nbsp;": " ",
    "&#39;": "'",
    "&mdash;": "—",
    "&ndash;": "–",
    "&lsquo;": "'",
    "&rsquo;": "'",
    "&ldquo;": '"',
    "&rdquo;": '"',
    "&hellip;": "…",
    "&copy;": "©",
  };
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : "";
    })
    .replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39|mdash|ndash|lsquo|rsquo|ldquo|rdquo|hellip|copy);/g, (m) => named[m] ?? m);
}

function cleanText(raw = "", maxLen = 300) {
  const decoded = decodeEntities(raw);
  const stripped = decoded.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (stripped.length <= maxLen) return stripped;
  return stripped.slice(0, maxLen - 1).trimEnd() + "…";
}

function safeHttpUrl(raw = "") {
  const trimmed = decodeEntities(raw).trim();
  if (!trimmed) return "";
  try {
    const u = new URL(trimmed);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : "";
  } catch {
    return "";
  }
}

function extractTag(block, tagName) {
  const re = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, "i");
  const match = block.match(re);
  return match ? match[1] : "";
}

function extractAtomLink(block) {
  const links = [...block.matchAll(/<link\b([^>]*?)\/?>/gi)];
  for (const m of links) {
    const attrs = m[1];
    const relMatch = attrs.match(/\brel=["']([^"']+)["']/i);
    const hrefMatch = attrs.match(/\bhref=["']([^"']+)["']/i);
    if (hrefMatch && (!relMatch || relMatch[1].toLowerCase() === "alternate")) {
      return hrefMatch[1];
    }
  }
  return extractTag(block, "link");
}

function extractImageUrl(block) {
  const patterns = [
    /<media:content\b[^>]*\burl=["']([^"']+)["']/i,
    /<media:thumbnail\b[^>]*\burl=["']([^"']+)["']/i,
    /<enclosure\b[^>]*\btype=["']image\/[^"']*["'][^>]*\burl=["']([^"']+)["']/i,
    /<enclosure\b[^>]*\burl=["']([^"']+)["'][^>]*\btype=["']image\/[^"']*["']/i,
  ];
  for (const re of patterns) {
    const m = block.match(re);
    if (m) {
      const valid = safeHttpUrl(m[1]);
      if (valid) return valid;
    }
  }
  const desc = decodeEntities(extractTag(block, "description") || extractTag(block, "content:encoded"));
  const imgMatch = desc.match(/<img\b[^>]*\bsrc=["']([^"']+)["']/i);
  return imgMatch ? safeHttpUrl(imgMatch[1]) : "";
}

function toIsoDate(raw = "") {
  const cleaned = cleanText(raw, 80);
  if (!cleaned) return new Date().toISOString();
  const parsed = Date.parse(cleaned);
  return Number.isNaN(parsed) ? new Date().toISOString() : new Date(parsed).toISOString();
}

export function parseFeedXml(xml, { source, category, isGoogleNews = false }, limit = MAX_PER_FEED) {
  const rssBlocks = [...xml.matchAll(/<item(?:\s[^>]*)?>([\s\S]*?)<\/item>/gi)].map((m) => m[1]);
  const atomBlocks = rssBlocks.length
    ? []
    : [...xml.matchAll(/<entry(?:\s[^>]*)?>([\s\S]*?)<\/entry>/gi)].map((m) => m[1]);

  const blocks = rssBlocks.length ? rssBlocks : atomBlocks;
  const items = [];

  for (const block of blocks) {
    if (items.length >= limit) break;
    let title = cleanText(extractTag(block, "title"), 240);
    const link = safeHttpUrl(rssBlocks.length ? extractTag(block, "link") : extractAtomLink(block));
    if (!title || !link) continue;

    // For Google News RSS, extract the real publisher from <source> and remove
    // the duplicate " - Publisher" suffix from the headline.
    let itemSource = source;
    if (isGoogleNews) {
      const publisher = cleanText(extractTag(block, "source"), 80);
      if (publisher) {
        itemSource = publisher;
        const suffix = ` - ${publisher}`;
        if (title.endsWith(suffix)) {
          title = title.slice(0, -suffix.length).trim();
        }
      }
    }

    const rawSummary =
      extractTag(block, "description") ||
      extractTag(block, "summary") ||
      extractTag(block, "content") ||
      "";
    let summary = cleanText(rawSummary, 320);

    // Google News descriptions only repeat the headline + publisher link
    if (isGoogleNews && summary.toLowerCase().startsWith(title.slice(0, 40).toLowerCase())) {
      summary = "";
    }

    const rawDate =
      extractTag(block, "pubDate") ||
      extractTag(block, "published") ||
      extractTag(block, "updated") ||
      extractTag(block, "dc:date") ||
      "";

    items.push({
      title,
      summary,
      url: link,
      source: itemSource,
      category,
      image_url: extractImageUrl(block),
      published_at: toIsoDate(rawDate),
    });
  }
  return items;
}

async function fetchFeed(feed) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(feed.url, {
      signal: controller.signal,
      headers: {
        "User-Agent": "FinClub-NewsBot/1.0 (+https://github.com/)",
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.5",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const items = parseFeedXml(xml, feed, MAX_PER_FEED);
    console.log(`[ok] ${feed.source}: parsed ${items.length} items`);
    return items;
  } catch (err) {
    console.warn(`[warn] ${feed.source} failed: ${err.message}`);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function upsertToSupabase(articles) {
  const endpoint = `${SUPABASE_URL}/rest/v1/market_news?on_conflict=url`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      "Content-Type": "application/json",
      // ignore-duplicates keeps any admin pin/takeaway edits intact
      Prefer: "resolution=ignore-duplicates,return=minimal",
    },
    body: JSON.stringify(articles),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Supabase upsert failed (${res.status}): ${body}`);
  }
}

async function pruneOldArticles() {
  const cutoff = new Date(Date.now() - RETENTION_DAYS * 86_400_000).toISOString();
  const endpoint = `${SUPABASE_URL}/rest/v1/market_news?pinned=eq.false&published_at=lt.${encodeURIComponent(cutoff)}`;
  const res = await fetch(endpoint, {
    method: "DELETE",
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
    },
  });
  if (!res.ok) {
    console.warn(`[warn] Prune skipped (${res.status})`);
  }
}

async function main() {
  if (!DRY_RUN && (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY)) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable.");
  }

  const results = await Promise.all(FEEDS.map(fetchFeed));
  const seen = new Set();
  const articles = [];

  for (const list of results) {
    for (const item of list) {
      if (seen.has(item.url)) continue;
      seen.add(item.url);
      articles.push(item);
    }
  }

  console.log(`Total unique headlines collected: ${articles.length}`);
  if (!articles.length) return;

  if (DRY_RUN) {
    console.log(JSON.stringify(articles.slice(0, 5), null, 2));
    return;
  }

  await upsertToSupabase(articles);
  await pruneOldArticles();
  console.log(`Synced ${articles.length} headlines to Supabase.`);
}

const isMain = process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop());
if (isMain) {
  main().catch((err) => {
    console.error("[error]", err.message);
    process.exit(1);
  });
}
