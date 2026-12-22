import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

// App identity assets, distinct from 24px functional interface icons.
export const productIcons = [
  {id:'skunky', name:'Skunky', description:'AI companion'},
  {id:'easyfile', name:'EasyFile', description:'File management'},
  {id:'sales-cloud', name:'Sales Cloud', description:'CRM and sales'},
  {id:'marketing-cloud', name:'Marketing Cloud', description:'Campaign management'},
  {id:'365-mcp-server', name:'365 MCP Server', description:'Microsoft 365 partner operations'},
  {id:'academy', name:'Academy', description:'Learning and skills'},
  {id:'clai', name:'ClAi', description:'AI studio'},
];

export const productIconBase = '/assets/product-icons/';
export const variantPath = (id,theme,format) => `${productIconBase}${id}/${id}-${theme}.${format}`;

export function renderProductIcons(){
  return `<section class="doc-section" id="product-icons"><h2>Product and app icons</h2><p>Seven Skunkworks product identities for Store listings, app launchers and product portals. Each 1024 × 1024 composition pairs the approved master mark with a distinct capability symbol. The master artwork is preserved, with a separately placed contrasting brand seal.</p><div class="asset-grid product-icons-grid">${productIcons.map(({id,name,description})=>`<article class="asset-card product-icon-card"><div class="product-icon-previews">${['light','dark'].map(theme=>`<figure class="product-icon-variant product-icon-variant--${theme}"><img src="${variantPath(id,theme,'png')}" width="112" height="112" alt="" loading="lazy"><figcaption>${theme==='light'?'Light':'Dark'}</figcaption></figure>`).join('')}</div><div class="asset-info"><h3>${name}</h3><p>${description}</p><div class="product-icon-downloads">${['light','dark'].map(theme=>['png','svg'].map(format=>`<a href="${variantPath(id,theme,format)}" download aria-label="Download ${name} ${theme} ${format.toUpperCase()}">${theme==='light'?'Light':'Dark'} ${format.toUpperCase()} <span aria-hidden="true">↓</span></a>`).join('')).join('')}</div></div></article>`).join('')}</div><p><a href="${productIconBase}manifest.json" download>Download the product icon manifest (JSON) ↓</a></p><ul><li>Use the correct light or dark variant and scale the square composition uniformly. Keep its clear space intact.</li><li>Use PNG for Store uploads and launcher artwork; SVG files are portable compositions with embedded original master imagery, not fully vector paths.</li><li>Keep meaningful product names or accessible labels alongside icons. Use functional interface icons rather than app identities for controls.</li></ul></section>`;
}

export async function buildProductIconManifest(root){
  const products=[];
  for(const product of productIcons){
    const variants=[];
    for(const theme of ['light','dark']){
      const files={};
      for(const format of ['png','svg']){
        const path=variantPath(product.id,theme,format);
        const bytes=await readFile(root+path.slice(1));
        files[format]={path,sha256:createHash('sha256').update(bytes).digest('hex'),sizeBytes:bytes.length};
      }
      variants.push({theme,...files});
    }
    products.push({...product,variants});
  }
  const manifest={
    collection:'Skunkworks Product and App Icons',
    width:1024,height:1024,
    themeVariants:['light','dark'],
    sources:[
      'https://brand.skunkworks.africa/assets/logos/mark-black.svg',
      'https://brand.skunkworks.africa/assets/logos/mark-white.svg',
      'https://brand.skunkworks.africa/assets/icons/learning.svg',
    ],products,
  };
  await writeFile(root+productIconBase.slice(1)+'manifest.json',JSON.stringify(manifest,null,2)+'\n');
}
