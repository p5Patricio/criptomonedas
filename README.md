# Nadie al mando

An interactive 3D page, in Spanish, about the history and inner workings of cryptocurrencies. By Symmetrical Code.

One idea holds it together: a SHA-256 hash is 64 hex digits, so it can be an 8 by 8 plate of pins, each as tall as its digit. The next block carries the exact mould. Change one payment and the pieces stop fitting.

## Run it

```sh
pnpm install
pnpm dev      # local server
pnpm test     # hashing, chain, mining and network rules
pnpm build    # type check and static site in dist/
```

Set `SITE_URL` when building to get canonical and Open Graph links.

## Where things live

| Folder | What it holds |
| --- | --- |
| `src/domain` | The rules, with no UI. Real SHA-256, real mining, the real genesis block. Tested. |
| `src/content` | History, people and sources. |
| `src/scene` | 3D kit. `engine.ts` draws every scene with one shared WebGL context. |
| `src/scene/scenes` | One file per scene: a pure state goes in, the scene moves to match it. |
| `src/lessons` | React islands: controls and the state each scene shows. |
| `src/pages/index.astro` | The page and its copy. |

## Visual rules

- Orange is a seal, or something you press. Green is the paper and the moulds. Dark means it does not fit, or it is yours in the attack.
- Pins always come from a real hash. Never draw a decorative one.
- Scenes render only while something moves, and jump to the result when the visitor prefers reduced motion.
- Facts age: review `src/content/history.ts` and the Satoshi section in `src/pages/index.astro` when news breaks.
