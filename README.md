# K-pop Gacha

Private K-pop gacha card website: win minigames to earn packs, open 3D packs, fill a 3D photobook.

Files: `index.html` (the site), `cards.js` (the list of cards), `cardart.js` (draws cards with your templates), `cards/` (card images), `cards/frames/` (your card templates).

## Add cards
1. Put the card image in the `cards` folder (1200 x 1800 px; WebP is smallest, free converter: squoosh.app).
2. Open `cards.js` and add one line for the card (examples are at the top of the file).
3. Upload `cards.js` and the new image to Vercel again.

Packs draw from every card in the list. Each group's photobook pages grow automatically.
Keep every `id` unique and never rename it, or players lose that card from their saved collection.

## Card templates
Every card is drawn from your SVG templates in `cards/frames/`: `<rarity>-under.svg` (background), then the idol photo, then `<rarity>-over.svg` (frame, header, nameplate, gloss). The site adds the card number, group and member name on the nameplate.
- To change a design, edit those SVG files (keep the 750 x 1125 size). The photo window and text positions are at the top of `cardart.js`.
- Common cards show the photo in a smaller window (about 9:10); rare and legendary cards show it almost full-bleed (2:3). Keep faces in the upper-middle of the photo so the nameplate does not cover them.
- Cards without an image show a silhouette placeholder inside the template.

## Notes
- Without Supabase keys, accounts and saves stay in each browser (localStorage). With keys, login and saves are online (see below).

## Supabase setup (about 5 minutes)
1. supabase.com > New project.
2. SQL Editor > New query > paste everything from `supabase.sql` > Run.
3. Authentication > Sign In / Providers > Email: for a quick private launch, turn OFF "Confirm email" (otherwise players must click an email link before logging in).
4. Project Settings > API: copy the Project URL and the `anon` public key into `supabase-config.js`. Never use the `service_role` key.
5. Authentication > URL Configuration: set Site URL to your Vercel address.
6. Upload everything to Vercel again (including `supabase.js`, `cloud.js`, `supabase-config.js`).

Existing browser-only accounts: the first time someone logs in with the same email on Supabase, their local progress on that browser uploads automatically.

Known limits: saves are last-write-wins if one account plays on two devices at once, and packs are still awarded by the browser, so a tech-savvy player could edit their own pack count. Fixing that needs server-side game logic (Supabase functions) later.

## Adding card photos (no code needed)
Every idol has a folder: `cards/<group>/<idol>/`  (e.g. `cards/ive/yujin/`).
Upload the photo there named `idol_group_rarity_number.webp`, e.g. `yujin_ive_common_01.webp`.
The full list of expected names is in `cards/FILENAMES.txt`.
- Use lowercase. Rarity is common, rare or legendary, and the number matches the card id (ive-yujin-02 is legendary -> `yujin_ive_legendary_02.webp`).
- Any photo type works: webp, jpg, jpeg, png or avif. The site finds whichever one you uploaded, so you can mix types. Only the name before the dot has to match.
- A card with no photo shows a placeholder until you upload one.
- A new extra card (e.g. a 3rd Yujin) needs one new line in `cards.js` (rarity), then its photo.

## Duplicates
A card has one photobook slot. Getting it again only raises its copies count. The pack reveal marks each card NEW or DUPLICATE.

## Card photos in Supabase Storage (no GitHub size limit, no folders needed)
1. Supabase > SQL Editor > run `supabase-storage.sql` (or Storage > New bucket > name `cards` > Public ON).
2. Storage > cards > Upload file: select MANY photos at once and upload them all straight into the bucket (no folders), e.g. `yujin_ive_common_01.webp`, `gaeul_ive_rare_02.png`.
3. Nothing else: when `SUPABASE_URL` is set in `supabase-config.js`, the site loads photos from the bucket automatically.
Want folders in the bucket instead? Add `window.CARD_FOLDERS = true;` to `supabase-config.js` and upload to `ive/yujin/...`.
To use the local `cards/` folder instead, add `window.CARD_PHOTOS = 'local';`.

## UI upgrade layer
`ui-upgrade.css` + `ui-upgrade.js` hold the scoped login, navigation, minigame and account-sheet upgrade. See `UPGRADE_NOTES.md`. Remove the two lines at the end of `index.html` that load them to return to the previous look.
