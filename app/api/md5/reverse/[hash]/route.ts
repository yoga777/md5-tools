import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { COMMON_PASSWORDS } from "@/lib/dictionary";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const HASH_RE = /^[0-9a-f]{32}$/;

function md5(text: string): string {
  return createHash("md5").update(text, "utf8").digest("hex");
}

const dictionary = new Map<string, string>(
  COMMON_PASSWORDS.map((word) => [md5(word), word]),
);

async function fetchText(url: string, timeoutMs = 12000): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
        accept: "text/html,text/plain,*/*",
      },
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}

function decodeEntities(s: string): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'");
}

// Extract every plausible candidate fragment from a rainbow-table result
// page and keep the one that re-hashes to the target hash. Verifying by
// re-hashing makes the lookup robust against markup changes and against
// error pages that merely echo the hash back.
function findVerifiedCandidate(html: string, hash: string): string | null {
  const fragments = new Set<string>();

  for (const match of html.matchAll(/>([^<>]{1,200})</g)) {
    const text = decodeEntities(match[1]).trim();
    if (text) fragments.add(text);
  }
  for (const match of html.matchAll(
    /(?:value|title|alt)\s*=\s*"([^"]{1,200})"/g,
  )) {
    const text = decodeEntities(match[1]).trim();
    if (text) fragments.add(text);
  }

  for (const candidate of fragments) {
    if (candidate.toLowerCase() === hash) continue;
    if (md5(candidate) === hash) return candidate;
  }
  return null;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ hash: string }> },
) {
  const { hash: raw } = await params;
  const hash = (raw || "").trim().toLowerCase();

  if (!HASH_RE.test(hash)) {
    return NextResponse.json(
      { success: false, error: "Invalid MD5 hash" },
      { status: 400 },
    );
  }

  const local = dictionary.get(hash);
  if (local !== undefined) {
    return NextResponse.json({
      success: true,
      plaintext: local,
      source: "dictionary",
    });
  }

  // Nitrxgen returns the plaintext as the whole response body.
  const nitrx = await fetchText(`https://www.nitrxgen.net/md5db/${hash}`);
  if (nitrx) {
    const candidate = nitrx.trim();
    if (candidate && candidate.length <= 200 && md5(candidate) === hash) {
      return NextResponse.json({
        success: true,
        plaintext: candidate,
        source: "nitrxgen",
      });
    }
  }

  // GromWeb renders the recovered string into its result page.
  const grom = await fetchText(`https://md5.gromweb.com/?md5=${hash}`);
  if (grom) {
    const candidate = findVerifiedCandidate(grom, hash);
    if (candidate !== null) {
      return NextResponse.json({
        success: true,
        plaintext: candidate,
        source: "gromweb",
      });
    }
  }

  return NextResponse.json({ success: false, error: "Not found" });
}
