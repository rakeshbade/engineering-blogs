import { XMLParser, XMLValidator } from "fast-xml-parser";
import { logger } from "./logger";
import { engineeringBlogs, type EngineeringBlog } from "./engineering-blogs";

const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 5_000;
const MAX_FEED_BYTES = 4_000_000;
const MAX_CONCURRENT_SOURCES = 6;
const CACHE_REFRESH_INTERVAL_MS = 5 * 60 * 1000;
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  cdataPropName: "#cdata",
  parseTagValue: false,
  trimValues: true,
});

export type ReadingArticle = {
  title: string;
  url: string;
  summary: string;
  publishedAt: string;
  blogName: string;
  sourceUrl: string;
};

type ParsedFeed = {
  validFeed: boolean;
  articles: ReadingArticle[];
};

type SourceResult = {
  articles: ReadingArticle[];
  source: "feed" | "search" | "failed";
  error?: string;
};

export type ReadingListResult = {
  articles: ReadingArticle[];
  refreshedAt: string;
  sourceCount: number;
  feedCount: number;
  searchFallbackCount: number;
};

type UnknownRecord = Record<string, unknown>;
type ReadingListSnapshot = {
  result: ReadingListResult;
  failedSources: Array<{ blogName: string; error: string }>;
};
type CachedReadingList = ReadingListSnapshot & { cachedAt: number };

let cachedReadingList: CachedReadingList | null = null;
let refreshInFlight: Promise<ReadingListSnapshot> | null = null;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function valuesAsArray(value: unknown): unknown[] {
  if (Array.isArray(value)) return value;
  return value == null ? [] : [value];
}

function childByLocalName(value: unknown, expectedName: string): unknown {
  if (!isRecord(value)) return undefined;
  const target = expectedName.toLowerCase();

  for (const [key, child] of Object.entries(value)) {
    const localName = key.split(":").at(-1)?.toLowerCase();
    if (localName === target) return child;
  }

  return undefined;
}

function documentRoot(value: unknown): { name: string; value: unknown } | null {
  if (!isRecord(value)) return null;
  for (const [key, rootValue] of Object.entries(value)) {
    if (key.startsWith("?") || key.startsWith("#")) continue;
    return {
      name: key.split(":").at(-1)?.toLowerCase() ?? key.toLowerCase(),
      value: rootValue,
    };
  }
  return null;
}

function textValue(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value.map(textValue).filter(Boolean).join(" ");
  }
  if (isRecord(value)) {
    const text = value["#text"] ?? value["#cdata"];
    if (text !== undefined) return textValue(text);
    return Object.entries(value)
      .filter(([key]) => !key.startsWith("@_"))
      .map(([, child]) => textValue(child))
      .filter(Boolean)
      .join(" ");
  }
  return "";
}

function decodeHtmlEntities(value: string): string {
  const namedEntities: Record<string, string> = {
    amp: "&",
    apos: "'",
    gt: ">",
    lt: "<",
    nbsp: " ",
    quot: '"',
    ndash: "–",
    mdash: "—",
    hellip: "…",
  };

  return value
    .replace(/&#(\d+);?/g, (match, decimal: string) => {
      const codePoint = Number(decimal);
      return Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : match;
    })
    .replace(/&#x([\da-f]+);?/gi, (match, hex: string) => {
      const codePoint = Number.parseInt(hex, 16);
      return Number.isInteger(codePoint) && codePoint >= 0 && codePoint <= 0x10ffff
        ? String.fromCodePoint(codePoint)
        : match;
    })
    .replace(/&([a-z]+);/gi, (match, name: string) => {
      return namedEntities[name.toLowerCase()] ?? match;
    });
}

function cleanSummary(value: unknown): string {
  const summary = decodeHtmlEntities(textValue(value))
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!summary) return "No summary was provided by the source.";
  if (summary.length <= 340) return summary;
  return `${summary.slice(0, 337).trimEnd()}…`;
}

function cleanTitle(value: unknown): string {
  return decodeHtmlEntities(textValue(value))
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isLikelyJobListing(article: ReadingArticle): boolean {
  const title = article.title.trim();
  return (
    /\b(?:jobs?|careers?|hiring|recruiters?|recruiting|salary|vacancies|job openings?|sourcers?|account executives?|sales leaders?|solutions architects?|technical instructors?|partner managers?)\b/i.test(
      `${title} ${article.url}`,
    ) ||
    /^(?:staff|sr\.?|senior|principal|director|sales|named|geo|enterprise hunter|delivery partner|gtm talent)\b/i.test(
      title,
    ) ||
    /(?:^|\s)[–-]\s*page\s+\d+\b/i.test(title) ||
    /^all(?:\s*[–-]|$)/i.test(title)
  );
}

function articleUrl(entry: unknown): string {
  const link = childByLocalName(entry, "link");
  const candidates = valuesAsArray(link);

  for (const candidate of candidates) {
    if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
    if (isRecord(candidate)) {
      const href = candidate["@_href"];
      if (typeof href === "string" && href.trim()) return href.trim();
    }
  }

  return textValue(childByLocalName(entry, "guid")).trim();
}

function canonicalUrl(rawUrl: string): string | null {
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    url.hash = "";

    for (const key of [...url.searchParams.keys()]) {
      if (
        key.toLowerCase().startsWith("utm_") ||
        ["fbclid", "gclid", "mc_cid", "mc_eid", "ref", "source"].includes(
          key.toLowerCase(),
        )
      ) {
        url.searchParams.delete(key);
      }
    }

    return url.toString();
  } catch {
    return null;
  }
}

function feedEntries(parsed: unknown): unknown[] {
  const rootElement = documentRoot(parsed);
  if (!rootElement) return [];
  const root = rootElement.value;
  if (!isRecord(root)) return [];

  const channel = childByLocalName(root, "channel");
  const entries =
    childByLocalName(channel, "item") ??
    childByLocalName(root, "item") ??
    childByLocalName(root, "entry");
  return valuesAsArray(entries);
}

function parseFeed(xml: string, blog: EngineeringBlog, now: number): ParsedFeed {
  const validation = XMLValidator.validate(xml);
  if (validation !== true) return { validFeed: false, articles: [] };

  let parsed: unknown;
  try {
    parsed = parser.parse(xml) as unknown;
  } catch {
    return { validFeed: false, articles: [] };
  }

  const rootElement = documentRoot(parsed);
  if (!rootElement) return { validFeed: false, articles: [] };
  const rootName = rootElement.name;
  const root = rootElement.value;
  const validFeed =
    rootName === "rss" ||
    rootName === "feed" ||
    rootName === "rdf" ||
    childByLocalName(root, "channel") !== undefined;
  if (!validFeed) return { validFeed: false, articles: [] };

  const cutoff = now - MAX_AGE_MS;
  const articles = feedEntries(parsed)
    .map((entry): ReadingArticle | null => {
      const title = cleanTitle(childByLocalName(entry, "title"));
      const url = canonicalUrl(articleUrl(entry));
      const rawDate =
        childByLocalName(entry, "pubDate") ??
        childByLocalName(entry, "published") ??
        childByLocalName(entry, "updated") ??
        childByLocalName(entry, "date");
      const publishedAt = new Date(textValue(rawDate));
      const timestamp = publishedAt.getTime();

      if (
        !title ||
        !url ||
        !Number.isFinite(timestamp) ||
        timestamp < cutoff ||
        timestamp > now + 5 * 60 * 1000
      ) {
        return null;
      }

      const summaryValue =
        childByLocalName(entry, "summary") ??
        childByLocalName(entry, "description") ??
        childByLocalName(entry, "encoded") ??
        childByLocalName(entry, "content");

      return {
        title,
        url,
        summary: cleanSummary(summaryValue),
        publishedAt: publishedAt.toISOString(),
        blogName: blog.name,
        sourceUrl: blog.url,
      };
    })
    .filter((article): article is ReadingArticle => article !== null);

  return { validFeed: true, articles };
}

function defaultFeedUrl(blog: EngineeringBlog): string {
  if (blog.feedUrl) return blog.feedUrl;
  const baseUrl = blog.url.replace(/\/+$/, "");

  if (new URL(baseUrl).hostname === "medium.com") {
    return `https://medium.com/feed${new URL(baseUrl).pathname}`;
  }

  return `${baseUrl}/feed/`;
}

function googleNewsSearchUrl(blog: EngineeringBlog): string {
  const hostname = new URL(blog.url).hostname.replace(/^www\./, "");
  const query = `site:${hostname} "${blog.name}" engineering -jobs -job -careers -career -hiring -recruiter -recruiting`;
  const url = new URL("https://news.google.com/rss/search");
  url.searchParams.set("q", query);
  url.searchParams.set("hl", "en-US");
  url.searchParams.set("gl", "US");
  url.searchParams.set("ceid", "US:en");
  return url.toString();
}

async function fetchFeedXml(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/atom+xml, application/rss+xml, application/xml, text/xml",
      "User-Agent": "EngineeringReadingList/1.0 (+https://news.google.com/rss)",
    },
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    redirect: "follow",
  });

  if (!response.ok) {
    throw new Error(`Feed returned HTTP ${response.status}`);
  }

  const contentLength = Number(response.headers.get("content-length") ?? 0);
  if (contentLength > MAX_FEED_BYTES) {
    throw new Error("Feed response exceeded the size limit");
  }

  const xml = await response.text();
  if (Buffer.byteLength(xml, "utf8") > MAX_FEED_BYTES) {
    throw new Error("Feed response exceeded the size limit");
  }

  return xml;
}

async function resolveSource(blog: EngineeringBlog, now: number): Promise<SourceResult> {
  try {
    const feed = parseFeed(await fetchFeedXml(defaultFeedUrl(blog)), blog, now);
    if (feed.validFeed) return { articles: feed.articles, source: "feed" };
  } catch {
    // A missing or unreachable feed is resolved through news search below.
  }

  try {
    const search = parseFeed(await fetchFeedXml(googleNewsSearchUrl(blog)), blog, now);
    if (search.validFeed) {
      return {
        articles: search.articles.filter((article) => !isLikelyJobListing(article)),
        source: "search",
      };
    }
    return { articles: [], source: "failed", error: "Search response was not a feed" };
  } catch (error) {
    return {
      articles: [],
      source: "failed",
      error: error instanceof Error ? error.message : "Unknown source error",
    };
  }
}

async function mapWithConcurrency<T, R>(
  items: T[],
  concurrency: number,
  callback: (item: T) => Promise<R>,
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIndex = 0;

  async function worker(): Promise<void> {
    while (true) {
      const index = nextIndex;
      nextIndex += 1;
      if (index >= items.length) return;
      results[index] = await callback(items[index]);
    }
  }

  await Promise.all(
    Array.from(
      { length: Math.min(concurrency, items.length) },
      () => worker(),
    ),
  );
  return results;
}

async function fetchReadingList(now = Date.now()): Promise<ReadingListSnapshot> {
  const memoized = new Map<string, Promise<SourceResult>>();
  const sourceResults = await mapWithConcurrency(
    engineeringBlogs,
    MAX_CONCURRENT_SOURCES,
    (blog) => {
      const feedUrl = defaultFeedUrl(blog);
      let pending = memoized.get(feedUrl);
      if (!pending) {
        pending = resolveSource(blog, now);
        memoized.set(feedUrl, pending);
      }
      return pending;
    },
  );

  const uniqueArticles = new Map<string, ReadingArticle>();
  for (const sourceResult of sourceResults) {
    for (const article of sourceResult.articles) {
      const key = article.url.toLowerCase();
      const existing = uniqueArticles.get(key);
      if (
        !existing ||
        new Date(article.publishedAt).getTime() >
          new Date(existing.publishedAt).getTime()
      ) {
        uniqueArticles.set(key, article);
      }
    }
  }

  const articles = [...uniqueArticles.values()].sort(
    (left, right) =>
      new Date(right.publishedAt).getTime() -
      new Date(left.publishedAt).getTime(),
  );
  const failedSources = sourceResults.flatMap((sourceResult, index) =>
    sourceResult.source === "failed"
      ? [
          {
            blogName: engineeringBlogs[index].name,
            error: sourceResult.error ?? "Source could not be reached",
          },
        ]
      : [],
  );

  return {
    result: {
      articles,
      refreshedAt: new Date(now).toISOString(),
      sourceCount: engineeringBlogs.length,
      feedCount: sourceResults.filter((source) => source.source === "feed").length,
      searchFallbackCount: sourceResults.filter(
        (source) => source.source === "search",
      ).length,
    },
    failedSources,
  };
}

function refreshReadingList(): Promise<ReadingListSnapshot> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = fetchReadingList()
    .then((snapshot) => {
      if (
        snapshot.result.feedCount + snapshot.result.searchFallbackCount > 0
      ) {
        cachedReadingList = { ...snapshot, cachedAt: Date.now() };
      } else {
        logger.warn(
          { failedSourceCount: snapshot.failedSources.length },
          "Reading list refresh returned no available sources",
        );
      }
      return snapshot;
    })
    .catch((error: unknown) => {
      logger.error({ err: error }, "Reading list refresh failed");
      throw error;
    })
    .finally(() => {
      refreshInFlight = null;
    });

  return refreshInFlight;
}

export async function getReadingList(): Promise<ReadingListSnapshot> {
  if (cachedReadingList) {
    if (
      Date.now() - cachedReadingList.cachedAt >= CACHE_REFRESH_INTERVAL_MS
    ) {
      void refreshReadingList().catch(() => undefined);
    }

    return {
      result: cachedReadingList.result,
      failedSources: cachedReadingList.failedSources,
    };
  }

  return refreshReadingList();
}

export function warmReadingListCache(): void {
  if (!cachedReadingList) {
    void refreshReadingList().catch(() => undefined);
  }
}
