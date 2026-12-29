# Personal Wallet

A manual finance tracker for iPhone. No bank connections, no accounts, no server. All data stays on your device (IndexedDB).

## 1. Run it locally
Service workers need `localhost` or HTTPS, so don't just double-click index.html.
1. Open a terminal in this folder.
2. Run `python3 -m http.server 8080`
3. Open http://localhost:8080 in your browser.

## 2. Host it free with HTTPS (pick one)
- **GitHub Pages:** create a repo, upload all files (keep the `icons` folder), then Settings > Pages > Deploy from branch `main` / root. Your link will be `https://<username>.github.io/<repo>/`.
- **Netlify:** go to app.netlify.com/drop and drag this whole folder in.
- **Cloudflare Pages:** create a project and upload the folder.

## 3. Open it on your iPhone
Open your HTTPS link in **Safari** (not Chrome or an in-app browser).

## 4. Add to Home Screen
Tap the Share button, then **Add to Home Screen**, then **Add**. Open it from the new icon. After the first load it works offline.

## 5. Back up and restore
Settings > **Export backup (JSON)** saves all accounts, transactions and categories. Save it to Files or iCloud Drive from the share sheet.
Settings > **Restore from backup** replaces everything with the file you pick (the file is checked first, and you must confirm).
Settings > **Export transactions (CSV)** is for spreadsheets only. It cannot be restored.
Back up weekly, and always before clearing Safari data or deleting the app.

## Updating the app
After you change the files, edit `V='wallet-v1'` in `service-worker.js` (e.g. to `wallet-v2`) and re-upload.

## How the money math works
Balances are never stored. Each balance = initial balance + all income - all expenses +/- transfers, recalculated from the transaction list every time. So editing or deleting a transaction automatically fixes every balance and report. Transfers are excluded from income and expense totals.
