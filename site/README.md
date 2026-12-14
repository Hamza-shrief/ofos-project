# OFOS — Online Food Ordering System

Front-end only (React + Vite + TanStack Router). Data is saved in the browser's local storage.

## Run locally (VS Code)
Needs Node.js 20 or newer. In the project folder:

    npm install
    npm run dev

Open http://localhost:3000. Build: `npm run build`. Tests: `npm test`.

## Demo accounts
- Admin: admin@ofos.com / Admin@123
- Customer: customer@ofos.com / Customer@123
- Card approved: 4242 4242 4242 4242 — declined: 4000 0000 0000 0002 (any future MM/YY, 3-digit CVV)

## Deploy on Vercel
Import the GitHub repository in Vercel (Framework: Vite, Build: `npm run build`, Output: `dist`).
`vercel.json` makes page links such as `/menu` work after a refresh.
