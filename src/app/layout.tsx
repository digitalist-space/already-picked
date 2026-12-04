import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import Script from "next/script";
import "./globals.css";
import { CompareProvider } from "@/components/CompareContext";
import CompareBar from "@/components/CompareBar";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { activeAssociateTag, isCatalogEnabled } from "@/lib/affiliate";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "AlreadyPicked | Curated Product Buying Guides",
    template: "%s | AlreadyPicked",
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    url: "/",
    title: "AlreadyPicked | Curated Product Buying Guides",
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary",
    title: "AlreadyPicked | Curated Product Buying Guides",
    description: SITE_DESCRIPTION,
  },
};

function ClientShell({ children }: { children: React.ReactNode }) {
  return (
    <CompareProvider>
      {children}
      <CompareBar />
    </CompareProvider>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const catalogEnabled = isCatalogEnabled();
  const hasAffiliateSetup = Boolean(activeAssociateTag(process.env.AMAZON_ASSOCIATE_TAG) && process.env.AMAZON_EDITORIAL_LINKS_JSON);
  return (
    <html lang="en" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        {/* Google tag (gtag.js) */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-X14NZRVE7J"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-X14NZRVE7J');
          `}
        </Script>
        {/* Header */}
        <header className="site-header">
          <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <Link href="/" className="site-brand">
              <span className="brand-mark">A</span>
              <div>
                <span className="brand-name">AlreadyPicked</span>
                <span className="brand-tagline">Better picks, less searching</span>
              </div>
            </Link>
            <nav className="site-nav">
              <Link href="/#guides">Buying guides</Link>
              {catalogEnabled && <><Link href="/products">All products</Link><Link href="/compare">Compare</Link></>}
              <Link href="/about">About</Link>
            </nav>
          </div>
        </header>

        {/* Main */}
        <main className="flex-1">
          <ClientShell>{children}</ClientShell>
        </main>

        {/* Footer with affiliate disclosure */}
        <footer className="site-footer">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <nav aria-label="Footer" className="mb-3 flex flex-wrap justify-center gap-4 text-sm"><Link href="/about">About AlreadyPicked</Link><Link href="/editorial-methodology">Editorial methodology</Link></nav>
            <p className="text-center text-xs leading-5 text-gray-500">
              {catalogEnabled ? <><strong>Affiliate Disclosure:</strong> As an Amazon Associate, I earn from qualifying purchases. Product prices and availability are subject to change; the retailer&apos;s current listing applies.</> : hasAffiliateSetup ? <>Affiliate Disclosure: As an Amazon Associate, I earn from qualifying purchases. Retailer product listings remain paused.</> : <>Affiliate monetization and retailer product listings are currently paused. Buying guides remain available.</>}
            </p>
            <p className="mt-4 text-center text-xs text-gray-400">
              &copy; {new Date().getFullYear()} AlreadyPicked. All
              rights reserved.
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
