# K-pop Gacha

Private K-pop gacha card website: win minigames to earn packs, open 3D packs, fill a 3D photobook.

Files: `index.html` (the site), `cards.js` (the list of cards), `cards/` (card images).

## Add cards
1. Put the card image in the `cards` folder (1200 x 1800 px; WebP is smallest, free converter: squoosh.app).
2. Open `cards.js` and add one line for the card (examples are at the top of the file).
3. Upload `cards.js` and the new image to Vercel again.

Packs draw from every card in the list. Each group's photobook pages grow automatically.
Keep every `id` unique and never rename it, or players lose that card from their saved collection.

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
