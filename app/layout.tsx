import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "MD5 Tools",
  description: "MD5 hashing and reverse lookup tool",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body>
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
