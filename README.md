---
title: KomikIndo API
emoji: 📚
colorFrom: blue
colorTo: indigo
sdk: docker
pinned: false
app_port: 7860
---

# KomikIndo API

API Wrapper untuk KomikIndo - Baca Komik Manga, Manhwa & Manhua Bahasa Indonesia.

## Endpoints

- `GET /komik/latest` - Komik terbaru
- `GET /komik/popular` - Komik populer
- `GET /komik/search?q=...` - Cari komik
- `GET /komik/detail/{id}` - Detail komik + daftar chapter
- `GET /chapter/{id}` - Baca chapter (gambar)

## Setup

```bash
npm install
npm run dev
```
