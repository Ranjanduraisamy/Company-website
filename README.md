# GRT Containers corporate website

React + Vite site. `npm install`, then `npm run dev` or `npm run build` (output in `dist/`).

- Company details and placeholders: `src/data/company.js`
- Page copy (draft, needs GRT's confirmation): `src/data/content.js`
- Images: illustrations live in `src/components/Art.jsx`. Put photos in `public/images/` and pass `src` to `<Art>`; gallery entries are in `src/pages/Projects.jsx`.
- Forms are **frontend only**. Nothing is sent or stored.
- Vercel settings are in `vercel.json`. No environment variables are needed.
- 3D container section: `src/components/container3d/` (timeline in `ContainerShowcase.jsx`, logo in `model.js`).
