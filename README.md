# satoe-hati

Website hub dan kalkulator berat badan ideal untuk **Satoe Hati Community** (Duri, Riau).

## Stack
- **Astro 5** (static output + Content Collections untuk kampanye Markdown)
- **Tailwind CSS v4**
- **React 19** (island khusus pada `/tools/cek-bb`)
- **Cloudflare Workers Static Assets** (`wrangler.jsonc`)

## Development
```bash
npm install
npm run dev
```

## Build & Deploy
```bash
npm run build
npm run cf:deploy
```

## Kustomisasi
- Info brand, kontak WA, Instagram, alamat club, foto, dan FAQ: `src/data/site.ts`
- Program / tantangan aktif: `src/content/campaigns/*.md`
- Foto asli: letakkan di `public/images/` lalu isi path-nya di `src/data/site.ts`
