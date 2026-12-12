export type BotFaq = {
  keywords: string[];
  answer: string;
  href?: string;
};

export const BOT_FAQS: BotFaq[] = [
  {
    keywords: ["stockslearner", "stock learner", "website", "क्या है"],
    answer:
      "StocksLearner एक शिक्षा-आधारित Hindi/English वेबसाइट है। यह market basics, calculators, IPO education और official source guides देती है।",
    href: "/about",
  },
  {
    keywords: ["start", "learning", "शुरू", "सीखना", "begin"],
    answer:
      "Beginners के लिए शेयर बाजार basics से शुरू करें, फिर SIP, risk management और support/resistance सीखें।",
    href: "/learn",
  },
  {
    keywords: ["nifty", "sensex", "bank nifty", "banknifty"],
    answer:
      "NIFTY 50, SENSEX और BANK NIFTY free-float market-cap based Indian market indices हैं। Live status के लिए उनके official exchange pages देखें।",
    href: "/nifty-50",
  },
  {
    keywords: ["support", "resistance", "support resistance"],
    answer:
      "Support वह area है जहाँ buying demand को देखने को मिल सकती है; resistance वह area है जहाँ selling supply दिखाई दे सकती है। ये guarantees नहीं हैं।",
    href: "/learn/support-and-resistance",
  },
  {
    keywords: ["vip", "membership", "plan", "प्रीमियम"],
    answer:
      "VIP page learning resources, community access और enquiry options दिखाती है। Online payments फिलहाल connected नहीं हैं और कोई profit return की guarantee नहीं है।",
    href: "/vip",
  },
  {
    keywords: ["ipo", "gmp"],
    answer:
      "IPO basics में offer documents, issue dates और allotment process देखें। GMP unofficial है, इसलिए listing price या returns की guarantee नहीं देता।",
    href: "/ipo",
  },
  {
    keywords: ["telegram", "channel", "community", "group"],
    answer:
      "StocksLearner का community channel @stock_learner3 है। Personal help के लिए @prime_stocks उपलब्ध है।",
    href: "/contact",
  },
  {
    keywords: ["team", "chat", "help", "team से", "बात"],
    answer:
      "मुझे उपलब्ध FAQ answer नहीं मिला। Website chat या Telegram से team से बात कर सकते हैं।",
    href: "/chat",
  },
];

export function matchBotAnswer(message: string) {
  const normalized = message.toLowerCase().replace(/[^a-z0-9\u0900-\u097f\s]/g, " ");
  let best: BotFaq | null = null;
  let bestScore = 0;

  for (const faq of BOT_FAQS) {
    const score = faq.keywords.reduce(
      (count, keyword) => count + (normalized.includes(keyword.toLowerCase()) ? 1 : 0),
      0,
    );
    if (score > bestScore) {
      best = faq;
      bestScore = score;
    }
  }
  return best;
}
