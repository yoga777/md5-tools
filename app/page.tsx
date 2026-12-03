"use client";

import { useCallback, useRef, useState } from "react";
import SparkMD5 from "spark-md5";

const HASH_RE = /^[0-9a-f]{32}$/i;

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="copybtn"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {}
      }}
    >
      {copied ? "Tersalin" : "Salin"}
    </button>
  );
}

function Digest({ value }: { value: string }) {
  return (
    <div className="digest">
      <span>{value}</span>
      <CopyButton text={value} />
    </div>
  );
}

function ReverseLookup() {
  const [hash, setHash] = useState("");
  const [state, setState] = useState<
    | { kind: "idle" }
    | { kind: "loading" }
    | { kind: "found"; plaintext: string; source: string }
    | { kind: "error"; message: string }
  >({ kind: "idle" });

  const valid = HASH_RE.test(hash.trim());

  const crack = async () => {
    const h = hash.trim().toLowerCase();
    if (!HASH_RE.test(h)) {
      setState({
        kind: "error",
        message: "Masukkan hash MD5 hex 32 karakter yang valid.",
      });
      return;
    }
    setState({ kind: "loading" });
    try {
      const res = await fetch(`/api/md5/reverse/${h}`);
      const data = await res.json();
      if (data.success) {
        setState({
          kind: "found",
          plaintext: data.plaintext,
          source: data.source || "",
        });
      } else {
        setState({
          kind: "error",
          message: "Teks asli tidak ditemukan di database yang tersedia.",
        });
      }
    } catch {
      setState({ kind: "error", message: "Pencarian gagal. Coba lagi." });
    }
  };

  return (
    <section className="card span2" id="pecahkan">
      <h2>Pecahkan Hash MD5</h2>
      <p className="sub">
        Cari teks asli di balik sebuah hash. Server menanyakan rainbow table publik dan memverifikasi setiap kandidat dengan hash ulang.
      </p>
      <div style={{ marginTop: 24 }}>
        <label className="label" htmlFor="lookup-hash">
          Hash yang mau dipecahkan
        </label>
        <div className="row">
          <input
            id="lookup-hash"
            className="input mono"
            placeholder="5f4dcc3b5aa765d61d8327deb882cf99"
            maxLength={32}
            value={hash}
            onChange={(e) => setHash(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && valid && crack()}
          />
          <button
            type="button"
            className="btn"
            disabled={!valid || state.kind === "loading"}
            onClick={crack}
          >
            {state.kind === "loading" ? "Memecahkan…" : "Pecahkan"}
          </button>
        </div>
      </div>
      <div className="result">
        {state.kind === "idle" && (
          <p className="hint">
            Tempel hash hex 32 karakter di atas, lalu jalankan.
          </p>
        )}
        {state.kind === "loading" && (
          <div style={{ display: "grid", gap: 8 }}>
            <div className="shimmer" />
            <div className="shimmer" style={{ width: "60%" }} />
          </div>
        )}
        {state.kind === "found" && (
          <div className="alert">
            <div className="hint" style={{ marginBottom: 6 }}>
              Berhasil dipecahkan
              {state.source ? ` · sumber: ${state.source}` : ""}
            </div>
            <div className="big mono">{state.plaintext}</div>
            <div style={{ marginTop: 8 }}>
              <CopyButton text={state.plaintext} />
            </div>
          </div>
        )}
        {state.kind === "error" && (
          <div className="alert error">Tidak ditemukan — {state.message}</div>
        )}
      </div>
      <p className="foot" style={{ borderTop: "1px solid var(--border)" }}>
        Keberhasilan tergantung hash-nya ada di database publik. Tidak ada
        jaminan cocok.
      </p>
    </section>
  );
}

function TextToMd5() {
  const [text, setText] = useState("");
  const digest = text ? SparkMD5.hash(text) : "";
  return (
    <section className="card" id="teks">
      <h2>Teks ke MD5</h2>
      <p className="sub">Hash berubah langsung sambil kamu mengetik.</p>
      <div style={{ marginTop: 16 }}>
        <textarea
          className="textarea"
          placeholder="Ketik atau tempel teks di sini…"
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Input text"
        />
      </div>
      <div style={{ marginTop: 16 }}>
        {digest ? (
          <Digest value={digest} />
        ) : (
          <p className="hint">Hasil hash akan muncul di sini.</p>
        )}
      </div>
    </section>
  );
}

function FileToMd5() {
  const [info, setInfo] = useState<string>("");
  const [digest, setDigest] = useState("");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const hashFile = useCallback((file: File) => {
    setBusy(true);
    setDigest("");
    setInfo(`${file.name} · ${file.size.toLocaleString()} bytes`);
    const spark = new SparkMD5.ArrayBuffer();
    const chunkSize = 2 * 1024 * 1024;
    let offset = 0;
    const reader = new FileReader();
    reader.onload = (e) => {
      spark.append(e.target?.result as ArrayBuffer);
      offset += chunkSize;
      if (offset < file.size) {
        readNext();
      } else {
        setDigest(spark.end());
        setBusy(false);
      }
    };
    reader.onerror = () => {
      setInfo("File tidak bisa dibaca.");
      setBusy(false);
    };
    const readNext = () =>
      reader.readAsArrayBuffer(file.slice(offset, offset + chunkSize));
    readNext();
  }, []);

  return (
    <section className="card" id="file">
      <h2>File ke MD5</h2>
      <p className="sub">Checksum file lokal apa pun, dibaca per potongan agar file besar tetap ringan.</p>
      <input
        ref={inputRef}
        type="file"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) hashFile(f);
        }}
      />
      <div
        className={`dropzone${drag ? " drag" : ""}`}
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          const f = e.dataTransfer.files?.[0];
          if (f) hashFile(f);
        }}
      >
        <span style={{ fontSize: 20 }}>↑</span>
        <span>Jatuhkan file di sini atau klik untuk memilih</span>
      </div>
      <div style={{ marginTop: 16 }}>
        {busy && <p className="hint">Menghitung {info}…</p>}
        {!busy && digest && (
          <>
            <p className="hint" style={{ marginBottom: 8 }}>{info}</p>
            <Digest value={digest} />
          </>
        )}
        {!busy && !digest && <p className="hint">Belum ada file dipilih.</p>}
      </div>
    </section>
  );
}

function CompareHashes() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const both = a.trim() !== "" && b.trim() !== "";
  const equal = both && a.trim().toLowerCase() === b.trim().toLowerCase();
  return (
    <section className="card span3" id="bandingkan">
      <div className="compare-flex">
        <div className="head">
          <h2>Bandingkan Hash</h2>
          <p className="sub">Tidak peka huruf besar/kecil, dicek langsung.</p>
        </div>
        <div style={{ flex: 1, display: "grid", gap: 16 }}>
          <div className="compare-inputs" style={{ display: "grid" }}>
            <div>
              <label className="label" htmlFor="compare-a">
                Hash A
              </label>
              <input
                id="compare-a"
                className="input mono"
                placeholder="d41d8cd98f00b204e9800998ecf8427e"
                value={a}
                onChange={(e) => setA(e.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="compare-b">
                Hash B
              </label>
              <input
                id="compare-b"
                className="input mono"
                placeholder="d41d8cd98f00b204e9800998ecf8427e"
                value={b}
                onChange={(e) => setB(e.target.value)}
              />
            </div>
          </div>
          {both ? (
            <span className={`badge ${equal ? "ok" : "no"}`}>
              {equal ? "✓ Identik" : "✕ Berbeda"}
            </span>
          ) : (
            <p className="hint">Isi kedua hash untuk membandingkannya.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="wrap">
      <header className="hero">
        <p className="kicker">Tools MD5 Online</p>
        <h1>Hash MD5: buat, pecahkan, bandingkan.</h1>
        <p>
          Pecahkan hash, buat checksum teks dan file, dan bandingkan dua
          hash — semua dalam satu halaman.
        </p>
      </header>
      <div className="grid">
        <ReverseLookup />
        <TextToMd5 />
        <FileToMd5 />
        <CompareHashes />
      </div>
    </div>
  );
}
