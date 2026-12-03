import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://yoga777.github.io/md5-tools";

const DESCRIPTION =
  "Tools MD5 online gratis: pecahkan (decode) hash MD5, buat hash dari teks dan file, bandingkan dua hash, plus API reverse lookup — cepat dan tanpa daftar.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "MD5 Tools — Pecahkan & Buat Hash MD5 Online",
    template: "%s — MD5 Tools",
  },
  description: DESCRIPTION,
  keywords: [
    "md5",
    "md5 decode",
    "md5 decrypt",
    "pecahkan hash md5",
    "reverse md5",
    "md5 hash generator",
    "teks ke md5",
    "file ke md5",
    "checksum md5",
    "bandingkan hash",
  ],
  authors: [{ name: "yoga777" }],
  creator: "yoga777",
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "id_ID",
    url: "/",
    siteName: "MD5 Tools",
    title: "MD5 Tools — Pecahkan & Buat Hash MD5 Online",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "MD5 Tools — Pecahkan & Buat Hash MD5 Online",
    description: DESCRIPTION,
  },
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
  },
  manifest: "/site.webmanifest",
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "MD5 Tools",
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any",
  inLanguage: "id",
  offers: { "@type": "Offer", price: "0", priceCurrency: "IDR" },
  featureList: [
    "Reverse MD5 lookup (decode hash)",
    "Text to MD5",
    "File to MD5",
    "Compare hashes",
    "API Tester",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <main className="shell">
          <div className="col">
            <header className="topbar">
              <div className="topbar-inner">
                <Link href="/" className="logo">
                  <span className="logo-mark">m5</span>
                  md5<em>tools</em>
                </Link>
                <nav>
                  <Link href="/api-tester" className="navlink">
                    Uji API
                  </Link>
                </nav>
              </div>
            </header>
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
