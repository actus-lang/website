<p align="center">
  <img src="public/mascot/actus-web.png" alt="Actus mascot presenting the Actus website" width="440" />
</p>

<h1 align="center">Actus Website & Documentation</h1>

<p align="center">
  Source repository for the Actus programming language website and documentation.<br />
  Built with <a href="https://folio.nikala.dev/">Folio</a>, SolidJS, and <a href="https://nikala.dev/">Nikala UI</a>, deployed on Cloudflare Workers.
</p>

<p align="center">
  <a href="https://github.com/actus-lang/actus">Compiler</a> ·
  <a href="https://github.com/actus-lang/actus/releases">Releases</a>
</p>

---

## Development

Requires [Bun](https://bun.sh) and (optionally) Python 3 for example checks and sticker syncing.

```bash
bun install
bun run dev       # start local dev server
bun run build     # build static site into dist/
bun run preview   # preview the production build
```

## Scripts

| Command | Purpose |
| --- | --- |
| `python3 scripts/check_examples.py` | Compiles and checks every Actus example in `docs/` against the installed compiler. |
| `bun run sync:errors` | Regenerates `docs/errors/` and `src/data/error-codes.ts` from the compiler catalog in `../actus`. |
| `bun run sync:stickers` | Trims HD mascot PNGs in `public/mascot/`, generates 480px web stickers in `src/assets/stickers/`, and updates `hd-manifest.ts`. |

## Layout

- `docs/` — MDX documentation pages, error code catalog (`docs/errors/`), and interactive labs (`docs/interactive/`).
- `src/components/` — Nikala UI primitives (`ui/`), landing sections (`landing/`), interactive labs (`interactive/`), and mascot stickers (`mascot/`).
- `public/` — Static assets served directly (`brand/`, `mascot/`, `screenshots/`).
- `docs.config.ts` — Site metadata, sidebar navigation, and Shiki syntax configuration.

## Contributing

Open a pull request against `main`. Make sure `python3 scripts/check_examples.py` and `bun run build` pass before merging.
