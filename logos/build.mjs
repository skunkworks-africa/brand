import {readFile, writeFile} from 'node:fs/promises';
import {logoVariants} from './content.mjs';

// Embed the corporate masters without changing their artwork or proportions.
// Each exported SVG is self-contained and works without a network connection.
export async function buildLogos(root) {
  const masters = {};
  for (const colour of ['black','white']) {
    masters[colour] = await readFile(root + `assets/logos/mark-${colour}.svg`, 'utf8');
  }
  for (const v of logoVariants) {
    const horizontal = v.layout === 'horizontal';
    const width = horizontal ? 1000 : 760;
    const height = horizontal ? 280 : 640;
    const mark = horizontal ? {x:40,y:40,size:200} : {x:230,y:40,size:300};
    const textX = horizontal ? 280 : 380;
    const nameY = horizontal ? (v.tag ? 132 : 160) : 442;
    const tagY = horizontal ? 186 : 505;
    const master = masters[v.colour].replace(/<svg\b[^>]*>/, `<svg x="${mark.x}" y="${mark.y}" width="${mark.size}" height="${mark.size}" viewBox="0 0 1172.25 1172.249948">`);
    const title = `SKUNKWORKS${v.tag ? ' '+v.tag : ''} — ${v.layout}, ${v.colour}`;
    await writeFile(root + `assets/logos/${v.filename}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title"><title id="title">${title}</title>${master}<g fill="${v.colour === 'black' ? '#111111' : '#ffffff'}" font-family="Arial, Helvetica, sans-serif" text-anchor="${horizontal ? 'start' : 'middle'}"><text x="${textX}" y="${nameY}" font-size="${horizontal ? 76 : 72}" font-weight="700" letter-spacing="2">SKUNKWORKS</text>${v.tag ? `<text x="${textX}" y="${tagY}" font-size="30" font-weight="400" letter-spacing="8">${v.tag}</text>` : ''}</g></svg>\n`);
  }
}
