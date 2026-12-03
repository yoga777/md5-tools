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
      {copied ? "Copied" : "Copy"}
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
        message: "Enter a valid 32-character hexadecimal MD5 hash.",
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
          message: "Plaintext not found in available databases.",
        });
      }
    } catch {
      setState({ kind: "error", message: "Lookup failed. Try again." });
    }
  };

  return (
    <section className="card span2">
      <h2>Reverse MD5 lookup</h2>
      <p className="sub">
        Find the original text behind a hash. Queries public rainbow tables.
      </p>
      <div style={{ marginTop: 24 }}>
        <label className="label" htmlFor="lookup-hash">
          Hash to crack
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
            {state.kind === "loading" ? "Cracking…" : "Crack"}
          </button>
        </div>
      </div>
      <div className="result">
        {state.kind === "idle" && (
          <p className="hint">
            Paste a 32-character hex hash above, then run the lookup.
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
              Plaintext recovered
              {state.source ? ` · source: ${state.source}` : ""}
            </div>
            <div className="big mono">{state.plaintext}</div>
            <div style={{ marginTop: 8 }}>
              <CopyButton text={state.plaintext} />
            </div>
          </div>
        )}
        {state.kind === "error" && (
          <div className="alert error">No result — {state.message}</div>
        )}
      </div>
      <p className="foot" style={{ borderTop: "1px solid var(--border)" }}>
        Success depends on the hash existing in a public database. No
        guarantee of a match.
      </p>
    </section>
  );
}

function TextToMd5() {
  const [text, setText] = useState("");
  const digest = text ? SparkMD5.hash(text) : "";
  return (
    <section className="card">
      <h2>Text to MD5</h2>
      <p className="sub">Hashes as you type.</p>
      <div style={{ marginTop: 16 }}>
        <textarea
          className="textarea"
          placeholder="Type or paste text here."
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Input text"
        />
      </div>
      <div style={{ marginTop: 16 }}>
        {digest ? (
          <Digest value={digest} />
        ) : (
          <p className="hint">The digest appears here.</p>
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
      setInfo("Could not read that file.");
      setBusy(false);
    };
    const readNext = () =>
      reader.readAsArrayBuffer(file.slice(offset, offset + chunkSize));
    readNext();
  }, []);

  return (
    <section className="card">
      <h2>File to MD5</h2>
      <p className="sub">Checksum of any local file.</p>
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
        <span>Drop a file or browse</span>
      </div>
      <div style={{ marginTop: 16 }}>
        {busy && <p className="hint">Hashing {info}…</p>}
        {!busy && digest && (
          <>
            <p className="hint" style={{ marginBottom: 8 }}>{info}</p>
            <Digest value={digest} />
          </>
        )}
        {!busy && !digest && <p className="hint">No file selected yet.</p>}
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
    <section className="card span3">
      <div className="compare-flex">
        <div className="head">
          <h2>Compare hashes</h2>
          <p className="sub">Case-insensitive, checked live.</p>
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
              {equal ? "✓ Identical" : "✕ Different"}
            </span>
          ) : (
            <p className="hint">Fill both hashes to compare them.</p>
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
        <h1>Hash, crack, compare.</h1>
        <p>
          Reverse lookups, live text hashing, and file checksums in one
          place.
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
