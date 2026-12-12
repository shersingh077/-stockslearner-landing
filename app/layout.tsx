import type { Metadata } from "next";
import ConsentAnalytics from "@/components/ConsentAnalytics";
import JsonLd from "@/components/JsonLd";
import SiteChrome from "@/components/SiteChrome";
import SupportWidget from "@/components/SupportWidget";
import { SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/seo";
import "./globals.css";

const organizationSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "Stock Learner",
      alternateName: ["StocksLearner", "Stock Learners"],
      url: SITE_URL,
      logo: `${SITE_URL}/stocklearner-official-logo.jpeg`,
      sameAs: ["https://t.me/stock_learner3"],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      alternateName: ["Stock Learners", "Stock Learner"],
      url: SITE_URL,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: ["en-IN", "hi-IN"],
    },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_NAME,

  title: {
    default: "Stock Learner | Stock Market Learning in Hindi",
    template: "%s | Stock Learner",
  },

  description:
    "Stock Learner offers stock market learning guides, Indian market reference tools, IPO explainers and investing calculators to help readers build financial knowledge. Educational content only; not investment advice.",

  keywords: [
    "Stock Learner",
    "StocksLearner",
    "StockLearners",
    "stock learners",
    "stock learner",
    "stock market learning India",
    "stock market education",
    "stock market learning in Hindi",
    "IPO education",
    "SIP calculator",
    "market research references",
  ],

  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  publisher: SITE_NAME,

  alternates: {
    canonical: "/",
    languages: {
      "en-IN": "/",
      "hi-IN": "/hi",
      "x-default": "/",
    },
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },

  openGraph: {
    title: SITE_TITLE,
    description:
      "Stock market learning guides, Indian market references, IPO explainers and investing calculators from Stock Learner.",
    url: SITE_URL,
    siteName: SITE_NAME,
    images: [
      {
        url: "/og-stocklearner.png",
        width: 1200,
        height: 630,
        alt: "StocksLearner",
      },
    ],
    locale: "en_IN",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description:
      "Explore stock market learning guides, Indian market references, IPO explainers and calculators. Educational content, not investment advice.",
    images: ["/og-stocklearner.png"],
  },

  icons: {
    icon: [
      { url: "/stocklearner-official-logo.jpeg", type: "image/jpeg" },
      { url: "/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },

  robots: {
    index: true,
    follow: true,
  },

  verification: {
    google: "0Nvm-72By-7BTfrCcyD1M0C_2ddyul5IKPb_dXBOFAE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className="h-full antialiased"
    >
      <head>
        <JsonLd data={organizationSchema} />
      </head>

      <body className="min-h-full flex flex-col">
        <SiteChrome>{children}</SiteChrome>
        <SupportWidget />
        <ConsentAnalytics />
      </body>
    </html>
  );
}