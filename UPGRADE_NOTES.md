# KPOP PACKS: UI/UX upgrade notes

Scope followed from `CLAUDE.md` / `DESIGN_SPEC.md`: **Cards, Card Packs and the Photobook are untouched.**

## What changed (3 files)
| File | Change |
|---|---|
| `ui-upgrade.css` (new) | All new styling. Every selector is scoped to `#auth`, `#bar`, `#nav`, `#games`, `#ngov`, `#pfov`. |
| `ui-upgrade.js` (new) | Presentation + accessibility only. Observes existing DOM, reads `App` data. No game rules, rewards, auth or saving logic changed. |
| `index.html` | Login form markup only (visible labels, show/hide password, tab roles) + 2 lines loading the new files. |

Everything else (`cards/`, `cards.js`, `cardart.js`, `pack3d.js`, `book3d.js`, `theme.css`, `theme.js`, `cloud.js`, `supabase*`, the pack-opener and photobook markup and scripts) is byte-identical to your upload.

## Upgraded
- **Login / Register**: persistent labels, show/hide password, inline field errors with focus on the bad field, loading state, "Create account" tab semantics + arrow keys, honest note about where progress is saved, ambient background.
- **Top bar / bottom nav**: 40px avatar + buttons, active tab pill + `aria-current`, centered nav on desktop, focus-trapped new-game dialog that returns focus.
- **Minigames**: rule chips taken from the existing rules, full-width Play buttons, 3-column hub on desktop; Memory Match progress bar + live status + low-moves warning + accessible card labels; Trivia progress dots, seconds readout, lettered answers with check/cross marks; Spin & Win busy state; result dialog with win/lose styling, "You now have N packs", focus trap, Esc.
- **Profile**: tap the avatar. Shows only real data (email, packs, unique cards / total, cards owned, rarity split, per-group album progress, where saves live) plus the existing New game / Log out.

## Behaviour notes
- At <= 520px wide, "New game" and "Log out" move from the top bar into the account sheet (avatar). Desktop keeps them in the bar.
- No timers, odds, rewards, currencies, levels or missions were added or changed.

## Verification (headless Chromium, seeded RNG, frozen clock)
Protected flow: idle pack, tear open, card reveal, swipe, book animation, Photobook cover/pages/group filter/card tap, at 1280, 820 and 390 px wide, original vs upgraded:
- 3,453 protected element-states compared (computed style + layout rect): **0 differences**.
- 23.8M content pixels compared: **0 differing**.
- Same cards drawn, same pack count, same album count, same page label. No console or page errors.
- The only pixel differences are a <=5/255 shadow halo under the top bar (the bar is 6px taller for touch targets, still inside the 60px `#views` already reserves) and the nav's own active-tab glow.

## Not covered here
- Online (Supabase) login could not be exercised offline; the new login states react to the same messages the existing code already writes, and were tested by simulating them.
- Card photos are not in the zip (they live in Supabase Storage), so tests used the built-in placeholders.
- Fonts were offline in the test sandbox (system fallback).

## Legendary autographs (added later, at your request)
- `cardart.js` now draws a signature on **legendary cards only**, above the photo and under the frame/gloss/hologram. It shows in the pack reveal, the photobook pages and the card inspector.
- Signature files live in `cards/autographs/` (50 included), named `idol_group.webp`. See `cards/autographs/README.txt`.
- KiiiKiii's member is **Leesol** (the card list said "Lea"; display name corrected, card ids unchanged so saved collections still work). Her photos are now named `leesol_kiiikiii_<rarity>_<NN>.webp`. `eunchae_le-sserafim.jpeg` was completely black, so it was left out.
- Verified: 459/459 common+rare card faces identical to before, 60/60 sampled canvas renders pixel-identical; all 51 legendary cards differ only by the added signature layer.
