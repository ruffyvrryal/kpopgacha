# K-pop Gacha

Private K-pop gacha card website: win minigames to earn packs, open 3D packs, fill a 3D photobook.

Everything is in one file, `index.html`. No build step.

## Put it online with GitHub Pages
1. On github.com, click **New repository**, name it (for example `kpop-gacha`), click **Create repository**.
2. Click **uploading an existing file**, drag in `index.html`, `.nojekyll` and `README.md`, then **Commit changes**.
3. Go to **Settings > Pages**. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After about a minute the site is at `https://YOUR-USERNAME.github.io/kpop-gacha/`.

## Notes
- Accounts and saves are stored in each browser (localStorage), not on a server yet. Real login and shared saves come with Supabase.
- A GitHub Pages site is public to anyone with the link, even from a private repo on a free plan.
