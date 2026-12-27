# GRT Containers corporate website

React + Vite site. `npm install`, then `npm run dev` or `npm run build` (output in `dist/`).

- Company details and placeholders: `src/data/company.js`
- Page copy (draft, needs GRT's confirmation): `src/data/content.js`
- Images: 3D renders in `public/images/renders/`. To regenerate, run `npx vite --port 5199` and `python3 tools/render/run.py`. To use photos, put them in `public/images/` and pass `src` to `<Art>`.
- Hero 3D view: `src/components/container3d/HeroCanvas.jsx`. The earlier scroll animation (`ContainerShowcase.jsx`) is kept but not shown on any page.
- Sign-in and quote requests are stored in Neon (see `docs/LOGIN_SETUP.md`). The careers form is **frontend only**: nothing is sent or stored.
- Vercel settings are in `vercel.json`. No environment variables are needed.

## Photos
`npm run images` downloads the stock photos listed in `docs/ASSET_MANIFEST.md` (also runs before every build).
