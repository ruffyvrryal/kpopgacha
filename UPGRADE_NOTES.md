# KPOP PACKS: UI/UX upgrade notes

Scope followed from `CLAUDE.md` / `DESIGN_SPEC.md`: **Cards, Card Packs and the Photobook are untouched.**

## What changed (4 files + autographs)
| File | Change |
|---|---|
| `ui-upgrade.css` (new) | All new styling. Every selector is scoped to `#auth`, `#bar`, `#nav`, `#games`, `#ngov`, `#pfov`. |
| `ui-feel.js` (new) | Sound, vibration and the legendary reveal moment. Watches the pack opener from the outside; no opener code was edited. |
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

## Sound, vibration and the legendary moment (added later)
- **Sound & vibration** are OFF until the player turns them on: speaker button in the top bar, or the switch in the account sheet (avatar). The choice is remembered. The first time, the button pulses a few times so people notice it.
- Sounds are synthesized in the browser (no audio files): pack tear, card flip, swipe, common/rare/legendary reveal, cards dropping into the book, "saved" chime, Memory match/miss, Trivia right/wrong, Spin ticks that slow down with the wheel, win/lose jingles.
- Vibration works on most Android phones. iPhones don't allow web vibration, so there it is sound only. The opener's own legendary buzz now follows the same toggle.
- **Legendary moment**: when a legendary card is flipped, gold flash, rotating rays, rising sparks and a "LEGENDARY - idol - group" banner play over the opener (always, even with sound off; reduced-motion users get a simple fade). Sound and vibration follow the toggle.

## Mobile sizing fixes
- On phones the page used to become wider than the screen on the Photobook tab (the book's decorative glow is 440px wide), which stretched the fixed top bar and nav and pushed the avatar partly off-screen. Fixed with `minimum-scale=1` in the viewport tag plus a sideways-overflow clip. The Photobook itself was not touched.
- Game screens use a compact phone layout: Back + title on one row, squarer Memory cards, redundant text hidden on short screens. Memory board, Trivia answers, Spin wheel and the login now fit without scrolling from 320x568 up to 430x932.

## Verification of the protected screens (latest run)
- 3,453 element-states (pack, cards, photobook) compared against your original: **0 differences** in DOM, computed style and layout, at 1280, 820 and 390 px wide.
- Mobile: all 13 frames pixel-identical. Desktop/tablet: 9 of 13 pixel-identical; the other 4 are mid-animation 3D frames (pack sway, page turn). Those vary run to run even for your untouched original (control test), so they are test timing, not a visual change.
- Eunchae has no signature (as requested); her legendary card shows normally without one.

## Duplicate cards are discarded (added later, at your request)
- When a pack is opened, a card you already own (or one that appears twice in the same pack) is a duplicate. Duplicates are **not saved** and **do not enter the photobook**: only new cards fly into the book, and the closing message says e.g. "Saved 2 cards to your K-pop photobook - 3 duplicates discarded".
- If **every** card is a duplicate, the photobook animation is skipped: a "No new cards this time" panel appears with the usual "Open another / View photobook" buttons.
- Flipping a duplicate now says "Duplicate: it will be discarded." The card still shows its DUPLICATE tag.
- Existing collections are untouched (cards you already own with extra copies keep their copy counts). New duplicates simply no longer add copies.
- Rolling it back: in `index.html`, change `var DISCARD_DUPES=true;` to `false`. That restores the old behaviour exactly (every card saved and animated).
- Verified: a mixed pack, an in-pack repeat, an all-duplicate pack, the "Skip to photobook" button with an all-duplicate pack, an all-new pack (identical to before: 0 differing pixels, 0 style/layout differences), and the switch set to false.

## Photobook: group buttons jump straight to the idol (added later)
- Tapping a group button (IVE, BLACKPINK, ...) now goes straight to that group's pages instead of turning every page in between. If the group is on the very next spread, you still get one natural page turn.
- The Prev / Next buttons, swiping and the page label work as before after a jump.
- Changed in `index.html` only (`jump()` and `render(now)`); `book3d.js` already supported an instant jump and is untouched.

## Trivia Quiz: new bonus rules (added later)
- Still 5 questions, 15 seconds each, 4 correct to win 1 pack.
- **If the first 4 answers are all correct (4 in a row)**, a popup asks whether to continue to question 5, the bonus: "Go for the bonus" or "Cash out: take 1 pack" (Esc also cashes out).
  - Bonus answered correctly: **2 packs**. Bonus missed (or timed out): **1 pack**. Cash out: **1 pack**.
- **Question 5 is always a very hard question**, drawn from a bank of 32 (real names, birthplaces, birthdays, labels, debut releases). Every fact was checked against published profiles; two items I first wrote from memory turned out wrong or disputed and were dropped. Add or edit questions in the `HARD` list in `index.html`: `["Question?","Right answer","Wrong 1","Wrong 2","Wrong 3"]`.
- If the streak is broken (a miss in questions 1-4) there is no popup: question 5 (very hard) is still asked and the old rule applies (4 of 5 correct = 1 pack).
- Because a missed bonus still pays 1 pack, taking the bonus carries no risk; that is how it was specified.
- Tested: streak + bonus right / wrong / cash out / Esc, and a miss in question 1 or 4 with question 5 right or wrong.
