export type NewsCategory =
  | "Indian markets"
  | "Global markets"
  | "Currency"
  | "Economy and RBI"
  | "Commodities"
  | "IPO";

export type NewsFeed = {
  name: string;
  url: string;
  category: NewsCategory;
};

export const NEWS_FEEDS: NewsFeed[] = [
  { name: "Moneycontrol", url: "https://www.moneycontrol.com/rss/latestnews.xml", category: "Indian markets" },
  { name: "Economic Times Markets", url: "https://economictimes.indiatimes.com/markets/rssfeeds/1977021501.cms", category: "Indian markets" },
  { name: "CNBC-TV18", url: "https://www.cnbctv18.com/rss/market.xml", category: "Indian markets" },
  { name: "LiveMint", url: "https://www.livemint.com/rss/markets", category: "Indian markets" },
  { name: "NDTV Profit", url: "https://www.ndtvprofit.com/rss/markets", category: "Indian markets" },
  { name: "BusinessLine", url: "https://www.thehindubusinessline.com/markets/feeder/default.rss", category: "Indian markets" },
  { name: "RBI", url: "https://www.rbi.org.in/pressreleases_rss.xml", category: "Economy and RBI" },
  { name: "PIB Economy", url: "https://pib.gov.in/RssMain.aspx?ModId=7&Lang=1&Reg=3&LnkId=2", category: "Economy and RBI" },
  { name: "CNBC-TV18 Commodities", url: "https://www.cnbctv18.com/rss/commodities.xml", category: "Commodities" },
  { name: "CNBC-TV18 IPO", url: "https://www.cnbctv18.com/rss/ipo.xml", category: "IPO" },
  { name: "Economic Times Forex", url: "https://economictimes.indiatimes.com/markets/forex/rssfeeds/22651294.cms", category: "Currency" },
  { name: "Reuters World", url: "https://feeds.reuters.com/reuters/worldNews", category: "Global markets" },
];
