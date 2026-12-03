"use client";

import { useState } from "react";
import Link from "next/link";

export default function ApiTester() {
  const [endpoint, setEndpoint] = useState(
    "/api/md5/reverse/900150983cd24fb0d6963f7d28e17f72",
  );
  const [response, setResponse] = useState("");
  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    setResponse("");
    setStatus("");
    const started = performance.now();
    try {
      const res = await fetch(endpoint);
      const text = await res.text();
      let pretty = text;
      try {
        pretty = JSON.stringify(JSON.parse(text), null, 2);
      } catch {}
      setResponse(pretty);
      setStatus(
        `${res.status} ${res.statusText} · ${Math.round(performance.now() - started)} ms`,
      );
    } catch (err) {
      setResponse(String(err));
      setStatus("Permintaan gagal");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="wrap" style={{ maxWidth: 1100 }}>
      <p style={{ margin: "20px 0 0" }}>
        <Link href="/" className="navlink" style={{ display: "inline-block" }}>
          ← Kembali ke Tools
        </Link>
      </p>
      <header className="hero" style={{ paddingTop: 20 }}>
        <h1 style={{ fontSize: 28 }}>Penguji API MD5</h1>
        <p>
          Jalankan pencarian reverse dan lihat respons JSON-nya.
        </p>
      </header>
      <section className="card">
        <div className="row" style={{ flexWrap: "wrap" }}>
          <select
            className="select"
            style={{ width: 110, flexShrink: 0 }}
            defaultValue="GET"
            aria-label="Method"
          >
            <option>GET</option>
          </select>
          <input
            className="input mono"
            style={{ flex: 1, minWidth: 220 }}
            placeholder="/api/md5/reverse/(hash value)"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && send()}
            aria-label="Endpoint"
          />
          <button
            type="button"
            className="btn secondary"
            onClick={send}
            disabled={busy || !endpoint.trim()}
          >
            {busy ? "Mengirim…" : "Kirim"}
          </button>
        </div>
        {status && (
          <p className="statusline">
            Status: <b>{status}</b>
          </p>
        )}
        <pre className="json">
          {response || "Respons akan muncul di sini…"}
        </pre>
      </section>
    </div>
  );
}
