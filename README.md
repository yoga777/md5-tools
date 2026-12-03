# MD5 Tools

MD5 hashing and reverse lookup tool — a Next.js app inspired by
[md5tools.fornubi.my.id](https://md5tools.fornubi.my.id/).

## Features

- **Reverse MD5 lookup** — paste a 32-character hex hash and crack it.
  The server route (`GET /api/md5/reverse/[hash]`) checks a built-in
  dictionary of common passwords first, then queries public rainbow
  tables (Nitrxgen, GromWeb). Every candidate from an external source
  is verified by re-hashing it locally before it is returned, so error
  pages or markup changes can never produce a wrong answer.
- **Text to MD5** — digest updates live as you type (SparkMD5, fully
  client-side).
- **File to MD5** — drag & drop or browse; the file is hashed locally
  in 2 MB chunks, so large files never leave the browser.
- **Compare hashes** — live, case-insensitive comparison with an
  Identical / Different badge.
- **API Tester** (`/api-tester`) — send a request to the reverse
  lookup endpoint and inspect the raw JSON response, status, and
  timing.

## API

```bash
curl https://<your-domain>/api/md5/reverse/5f4dcc3b5aa765d61d8327deb882cf99
# {"success":true,"plaintext":"password","source":"dictionary"}

curl https://<your-domain>/api/md5/reverse/900150983cd24fb0d6963f7d28e17f72
# {"success":true,"plaintext":"abc","source":"dictionary"}
```

Invalid hashes return `400 {"success":false,"error":"Invalid MD5 hash"}`;
unknown hashes return `{"success":false,"error":"Not found"}`.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

## Deploy

Import this repository in [Vercel](https://vercel.com/new) — no
environment variables or database are required. It also runs on any
Node.js host that supports `next start`.
