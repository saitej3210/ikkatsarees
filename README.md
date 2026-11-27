# Krishika Apparels — GitHub Pages storefront

Complete static shop (home, shop, categories, products, bag, wishlist, coupon, checkout, orders, returns, support, reviews, heritage, policies).

## Deploy = one command
In the VS Code terminal (this folder):

    .\deploy.bat          (Windows PowerShell / cmd)
    ./deploy.sh           (Mac / Linux)

or press **Ctrl+Shift+B** (runs the "Deploy to GitHub" task). Add a message if you like: `.\deploy.bat "new products"`.
It commits everything and pushes to https://github.com/saitej3210/ikkatsarees (branch `main`).

### One-time GitHub setting
Repo → **Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main`, folder `/ (root)` → Save.**
Site: https://saitej3210.github.io/ikkatsarees/ (live about a minute after each push).

## IMPORTANT: receiving orders
GitHub Pages cannot receive form data by itself. Pick one in `assets/config.js`:
1. `formEndpoint` — create a free form at formspree.io, paste its URL (e.g. `https://formspree.io/f/xxxx`). Orders, support, returns, reviews and newsletter sign-ups then arrive in your email. (Web3Forms also works: endpoint `https://api.web3forms.com/submit` + `formAccessKey`.)
2. `whatsapp` — your number (e.g. `919876543210`). If no form endpoint works, checkout opens a pre-filled WhatsApp message with the order.
With neither set, customers see "Orders cannot be sent right now".

## Edit products
`data/products.js`: names, prices, stock, flags (`featured`, `bestseller`, `trending`, `new_arrival`), `images`, `variants` (sizes). Put photos in `images/products/`.
Sample content: all 27 products, prices, stock, images and the policy text are placeholders. Replace them before launch.

## Notes
- Stock is not reduced automatically; update `stock` yourself.
- Coupons (`config.js`) are checked in the browser; verify on each order.
- Bag, wishlist, saved address and recent orders live in the customer's browser (no login).
- Also works unchanged on Netlify / any static host, and on a custom domain.

## Hero, colours and occasions
- **Hero media:** drop `hero.mp4` (+ optional `hero-mobile.mp4`, `poster.jpg`) into `images/hero/` and set `heroVideo`, `heroVideoMobile`, `heroPoster` in `assets/config.js`. Empty = animated ikat weave (no heavy 3D, faster load).
- **Floating product card:** `heroProducts: ['slug1','slug2']` in config; blank = featured sarees.
- **Shop by colour / occasion:** each product has `colour` and `tags` (wedding, festive, everyday, work) in `data/products.js`. The tags are a first guess; edit them. Links: `shop?colour=indigo`, `shop?occasion=wedding`.
