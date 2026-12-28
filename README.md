# Criptomonedas

An interactive 3D page, in Spanish and English, about the history and inner workings of cryptocurrencies. By Symmetrical Code.

One idea holds it together: a SHA-256 hash is 64 hex digits, so it can be an 8 by 8 plate of pins, each as tall as its digit. The next block carries the exact mould. Change one payment and the pieces stop fitting.

## Run it

```sh
pnpm install
pnpm dev      # local server
pnpm test     # hashing, chain, mining and network rules
pnpm build    # type check and static site in dist/
```

Set `SITE_URL` when building to get canonical and Open Graph links, and `BASE_PATH` when the site lives under a sub-path.

## Publish

`.github/workflows/pages.yml` tests and builds every push. It publishes to GitHub Pages once Pages is on: repository Settings, Pages, Source: GitHub Actions. The address and sub-path come from GitHub, so a custom domain needs no change here.

Reserved for later, not configured yet: `criptomonedas.symmetricalcode.com`.

## Where things live

| Folder | What it holds |
| --- | --- |
| `src/domain` | The rules, with no UI. Real SHA-256, real mining, the real genesis block. Tested. |
| `src/content` | All copy, in `es.ts` and `en.ts`, and the numbered sources. A test keeps both languages in step. |
| `src/theme` | Light and dark theme, and the wave that switches them. |
| `src/scene` | 3D kit. `engine.ts` draws every scene with one shared WebGL context. |
| `src/scene/scenes` | One file per scene: a pure state goes in, the scene moves to match it. |
| `src/lessons` | React islands: controls and the state each scene shows. |
| `src/components/Story.astro` | The page. Spanish at `/`, English at `/en/`. |

## Visual rules

- Copper is a seal, or something you press. Green is aged copper and marks the moulds. Steel is the block. Dark means it does not fit, or it is yours in the attack.
- Pins always come from a real hash. Never draw a decorative one.
- Every color outside the 3D blocks comes from a token in `global.css`, so both themes stay complete.
- Scenes render only while something moves, and jump to the result when the visitor prefers reduced motion.
- Facts age: review `history` and `suspects` in both language files when news breaks, and cite a source in `src/content/sources.ts`.
