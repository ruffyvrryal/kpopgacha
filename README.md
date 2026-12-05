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
- Accounts and saves are stored in each browser (localStorage), not on a server yet. Real login and shared saves come with Supabase.
