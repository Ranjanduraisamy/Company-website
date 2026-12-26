// Downloads the photos in src/data/photos.json into public/images and writes docs/ASSET_MANIFEST.md.
// Runs before every build. A failed download never fails the build: the site then loads that photo from Pexels.
import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import { fileUrl, pageUrl } from '../src/data/photo-url.js';

const root = new URL('../', import.meta.url);
const photos = JSON.parse(await readFile(new URL('src/data/photos.json', root)));
const size = async (u) => { try { return (await stat(u)).size; } catch { return 0; } };

if (!process.argv.includes('--manifest-only')) {
  await Promise.all(photos.map(async (p) => {
    const out = new URL(`public/images/${p.file}`, root);
    if (await size(out)) return;
    try {
      const res = await fetch(fileUrl(p), { signal: AbortSignal.timeout(20000) });
      const type = res.headers.get('content-type') || '';
      if (!res.ok || !type.startsWith('image/')) throw new Error(`${res.status} ${type}`);
      await mkdir(new URL('.', out), { recursive: true });
      await writeFile(out, Buffer.from(await res.arrayBuffer()));
      console.log('downloaded', p.file);
    } catch (e) {
      console.warn('NOT downloaded', p.file, '-', e.message);
    }
  }));
}

const rows = await Promise.all(photos.map(async (p) => {
  const have = await size(new URL(`public/images/${p.file}`, root));
  return `| \`${p.file}\` | [Source page](${pageUrl(p)}) | [File](${fileUrl(p)}) | ${p.by} | Pexels License | ${p.size} | ${p.use} | ${have ? 'Yes' : 'No'} |`;
}));
await mkdir(new URL('docs/', root), { recursive: true });
await writeFile(new URL('docs/ASSET_MANIFEST.md', root), `# Photo asset manifest

Stock photographs from Pexels. They illustrate the kind of work; they do **not** show GRT Containers' products, staff or facility.
Licence terms: https://www.pexels.com/license/ (free for commercial use, attribution not required; photographers are credited anyway).

"Local file" records whether the file existed in \`public/images\` when this manifest was generated. Run \`npm run images\` to download.
Source pages were read for photographer and licence; open each one once before launch to confirm the picture and terms.

| File (public/images/…) | Source page | Direct file URL | Photographer | Licence | Original size | Used in | Local file |
|---|---|---|---|---|---|---|---|
${rows.join('\n')}

## Still needed (no suitable verified photo found)
- A six-wheel truck with an enclosed container body (best: a photo of a real GRT delivery)
- Quality inspection with gauges or tape on a container frame
- Close-up of container door hinges and locking gear
- Weld bead close-up
- Custom industrial container
`);
