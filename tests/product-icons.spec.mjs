import {test,expect} from '@playwright/test';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);

const expected=['Skunky','EasyFile','Sales Cloud','Marketing Cloud','365 MCP Server','Academy','ClAi'];

test('product icon manifest and downloads contain 28 verified square assets',async({page})=>{
  const response=await page.request.get('/assets/product-icons/manifest.json');
  expect(response.ok()).toBe(true);
  const manifest=await response.json();
  expect(manifest.products.map(p=>p.name)).toEqual(expected);
  expect([manifest.width,manifest.height]).toEqual([1024,1024]);
  for(const product of manifest.products){
    expect(product.variants.map(v=>v.theme)).toEqual(['light','dark']);
    for(const variant of product.variants){
      for(const format of ['png','svg']){
        const file=variant[format];
        const result=await page.request.get(file.path);
        expect(result.ok(),file.path).toBe(true);
        const bytes=await result.body();
        expect(bytes.length).toBe(file.sizeBytes);
        expect(createHash('sha256').update(bytes).digest('hex')).toBe(file.sha256);
        if(format==='png'){
          expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
          expect([bytes.readUInt32BE(16),bytes.readUInt32BE(20)]).toEqual([1024,1024]);
          expect(bytes.length).toBeLessThan(5*1024*1024);
        }else{
          const svg=bytes.toString('utf8');
          expect(svg).toContain('viewBox="0 0 1024 1024"');
          expect(svg).toContain('data:image/svg+xml;base64,');
          expect(svg).not.toMatch(/(?:href|src)="https?:\/\//);
        }
      }
    }
  }
});

for(const theme of ['light','dark']) for(const width of [320,1280]) test(`product icon gallery fits ${width}px in ${theme} theme`,async({page})=>{
  await page.setViewportSize({width,height:900});
  await page.emulateMedia({colorScheme:theme});
  await page.goto('/iconography/#product-icons');
  if(await page.getByRole('button',{name:'Required only',exact:true}).isVisible()) await page.getByRole('button',{name:'Required only',exact:true}).click();
  const section=page.locator('#product-icons');
  await expect(section.getByRole('heading',{name:'Product and app icons'})).toBeVisible();
  await expect(section.locator('.product-icon-card')).toHaveCount(7);
  await expect(section.locator('.product-icon-card img')).toHaveCount(14);
  await expect(section.locator('.product-icon-card a[download]')).toHaveCount(28);
  for(const name of expected){
    const card=section.locator('.product-icon-card').filter({has:page.getByRole('heading',{name,exact:true})});
    await expect(card.getByRole('link',{name:`Download ${name} light PNG`})).toHaveAttribute('download','');
    await expect(card.getByRole('link',{name:`Download ${name} dark SVG`})).toHaveAttribute('download','');
  }
  // Force lazy previews to load and verify decoded dimensions, including mobile.
  const images=section.locator('img');
  for(let i=0;i<await images.count();i++){
    const image=images.nth(i);
    await image.scrollIntoViewIfNeeded();
    await expect.poll(()=>image.evaluate(el=>el.complete&&el.naturalWidth===1024&&el.naturalHeight===1024)).toBe(true);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const violations=await page.evaluate(async()=>{
    const result=await axe.run(document.querySelector('#product-icons'),{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});
    return result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}));
  });
  expect(violations).toEqual([]);
  await section.screenshot({path:`test-results/product-icons-${theme}-${width}.png`,animations:'disabled'});
});

test('downloads and search expose the product icon collection',async({page})=>{
  await page.goto('/downloads/');
  await expect(page.getByRole('link',{name:'product and app icons'})).toHaveAttribute('href','/iconography/#product-icons');
  const search=await (await page.request.get('/search-index.json')).json();
  const iconography=search.find(entry=>entry.url==='/iconography/');
  for(const name of expected) expect(iconography.text).toContain(name);
});
