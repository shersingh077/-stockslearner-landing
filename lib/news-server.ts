import "server-only";
import { NEWS_FEEDS, type NewsCategory } from "@/lib/newsFeeds";

export type MarketNewsItem = {
  id: string;
  title: string;
  link: string;
  publishedAt: string;
  source: string;
  category: NewsCategory;
  snippet: string;
};

const TIP_WORDS = /\b(buy|sell|target|stoploss|stop-loss|guaranteed|tip|trading tip)\b|खरीदो|बेचो|टारगेट|स्टॉपलॉस|गारंटी|टिप/i;

function decodeEntities(value: string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripSnippet(value: string) {
  const words = decodeEntities(value).split(/\s+/).filter(Boolean).slice(0, 30);
  return words.join(" ");
}

function getTag(block: string, tag: string) {
  const match = block.match(new RegExp(`<${tag}(?:[^>]*)>([\\s\\S]*?)<\\/${tag}>`, "i"));
  return match ? decodeEntities(match[1]) : "";
}

export async function fetchMarketNews(): Promise<{ items: MarketNewsItem[]; failedFeeds: string[]; fetchedAt: string }> {
  const all: MarketNewsItem[] = [];
  const failedFeeds: string[] = [];
  await Promise.all(NEWS_FEEDS.map(async (feed) => {
    try {
      const response = await fetch(feed.url, {
        headers: { "User-Agent": "StockLearner/1.0 (+https://stockslearner.online)" },
        next: { revalidate: 1800 },
        signal: AbortSignal.timeout(7000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const xml = await response.text();
      const blocks = xml.match(/<(?:item|entry)\b[\s\S]*?<\/(?:item|entry)>/gi) || [];
      for (const block of blocks) {
        const title = getTag(block, "title").replace(/^<[^>]+>/, "");
        if (!title || TIP_WORDS.test(title)) continue;
        const linkMatch = block.match(/<(?:link)[^>]*(?:href=["']([^"']+)["'])?[^>]*>(?:([^<]+))?/i);
        const link = (linkMatch?.[1] || linkMatch?.[2] || "").trim();
        if (!link || !/^https?:\/\//i.test(link)) continue;
        const dateText =
          getTag(block, "pubDate") ||
          getTag(block, "published") ||
          getTag(block, "updated") ||
          getTag(block, "dc:date");
        const publishedAt = dateText ? new Date(dateText).toISOString() : new Date().toISOString();
        if (Number.isNaN(new Date(publishedAt).getTime())) continue;
        const description = getTag(block, "description") || getTag(block, "summary") || getTag(block, "content");
        all.push({
          id: `${feed.name}:${title}:${publishedAt}`,
          title,
          link,
          publishedAt,
          source: feed.name,
          category: feed.category,
          snippet: stripSnippet(description),
        });
      }
    } catch {
      failedFeeds.push(feed.name);
    }
  }));

  const seen = new Set<string>();
  const items = all
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .filter((item) => {
      const key = item.title.toLowerCase().replace(/[^a-z0-9\u0900-\u097f]+/g, " ").trim();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  return { items, failedFeeds, fetchedAt: new Date().toISOString() };
}
