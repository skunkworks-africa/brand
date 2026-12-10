import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
async function requiredOnly(page){await page.getByRole('button',{name:'Required only',exact:true}).first().click();}
test('search finds components, handles no results and opens direct links',async({page})=>{
 await page.goto('/');await requiredOnly(page);await page.getByRole('button',{name:'Search the design system'}).click();await page.getByRole('searchbox',{name:'Search documentation'}).fill('buttons');await expect(page.locator('.search-result').first()).toContainText('Buttons');await page.getByRole('searchbox',{name:'Search documentation'}).fill('zzzznomatches');await expect(page.locator('#search-count')).toContainText('No matching');await page.getByRole('searchbox',{name:'Search documentation'}).fill('design tokens');await page.locator('.search-result').first().click();await expect(page).toHaveURL(/tokens/);
});
test('navigation filter and legacy bookmarks work',async({page})=>{
 await page.goto('/');await requiredOnly(page);await page.locator('#desktop-find').fill('accordion');await expect(page.locator('.sidebar .nav-group a:visible')).toHaveCount(1);await page.locator('.sidebar').getByRole('link',{name:'Accordion',exact:true}).click();await expect(page.getByRole('heading',{level:1})).toContainText('Reveal');await page.goto('/#logos');await expect(page).toHaveURL(/\/logos\//);
});
test('Escape closes search with a populated search input',async({page})=>{
 await page.goto('/');await requiredOnly(page);await page.getByRole('button',{name:'Search the design system'}).click();await page.locator('#global-search').fill('buttons');await page.keyboard.press('Escape');await expect(page.locator('#search-dialog')).toBeHidden();await expect(page.getByRole('button',{name:'Search the design system'})).toBeFocused();
});
test('theme persists and swaps the approved logo',async({page})=>{
 await page.emulateMedia({colorScheme:'light'});await page.goto('/');await requiredOnly(page);await page.getByRole('button',{name:'Switch to dark theme'}).click();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.locator('.mark-dark')).toBeVisible();await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.getByRole('button',{name:'Switch to light theme'}).click();await expect(page.locator('.mark-light')).toBeVisible();
});

test('header uses transparent local master marks in light and dark system themes',async({page})=>{
 for(const theme of ['light','dark']){
  await page.emulateMedia({colorScheme:theme});
  await page.goto('/');
  if(await page.locator('#consent-banner').isVisible())await requiredOnly(page);
  for(const width of [320,1440]){
   await page.setViewportSize({width,height:900});
   const mark=page.locator('.brand-mark .mark-'+theme);
   const other=page.locator('.brand-mark .mark-'+(theme==='dark'?'light':'dark'));
   await expect(mark).toHaveAttribute('src','/assets/logos/mark-'+(theme==='dark'?'white':'black')+'.svg');
   await expect(mark).toBeVisible();
   await expect(other).toBeHidden();
   await expect(page.locator('.brand-mark')).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
   await expect(mark).toHaveCSS('background-color','rgba(0, 0, 0, 0)');
   await expect.poll(()=>mark.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
   const pixels=await mark.evaluate(img=>{
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=64;
    const ctx=canvas.getContext('2d');
    ctx.drawImage(img,0,0,64,64);
    const corners=[[0,0],[63,0],[0,63],[63,63]].map(([x,y])=>ctx.getImageData(x,y,1,1).data[3]);
    const data=ctx.getImageData(0,0,64,64).data;
    let opaque=0,transparent=0;
    for(let i=3;i<data.length;i+=4){if(data[i]===255)opaque++;if(data[i]===0)transparent++;}
    return {corners,opaque,transparent};
   });
   expect(pixels.corners).toEqual([0,0,0,0]);
   expect(pixels.opaque).toBeGreaterThan(0);
   expect(pixels.transparent).toBeGreaterThan(0);
  }
 }
});
test('consent is persisted, editable and can be revoked',async({page})=>{
 await page.goto('/');await requiredOnly(page);await expect(page.locator('#consent-banner')).toBeHidden();expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('skw-design-consent')).analytics)).toBe(false);await page.getByRole('button',{name:'Cookie preferences'}).click();await page.locator('#analytics-choice').check();await page.getByRole('button',{name:'Save preferences'}).click();await page.reload();expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('skw-design-consent')).analytics)).toBe(true);await page.getByRole('button',{name:'Cookie preferences'}).click();await page.locator('#preferences-required').click();expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('skw-design-consent')).analytics)).toBe(false);
});
test('tabs use arrow, Home and End keys',async({page})=>{
 await page.goto('/tabs/');await requiredOnly(page);await page.getByRole('tab',{name:'Usage',exact:true}).focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('tab',{name:'Implementation'})).toHaveAttribute('aria-selected','true');await expect(page.locator('#code-panel')).toBeVisible();await page.keyboard.press('End');await expect(page.getByRole('tab',{name:'Accessibility',exact:true})).toBeFocused();await page.keyboard.press('Home');await expect(page.getByRole('tab',{name:'Usage',exact:true})).toBeFocused();
});
test('dialog closes with Escape and returns focus',async({page})=>{
 await page.goto('/dialogs/');await requiredOnly(page);const trigger=page.getByRole('button',{name:'Open example dialog'});await trigger.click();await expect(page.locator('#example-dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('#example-dialog')).toBeHidden();await expect(trigger).toBeFocused();
});
test('form validation and table empty state are useful',async({page})=>{
 await page.goto('/forms/');await requiredOnly(page);await page.getByRole('button',{name:'Validate example'}).click();await expect(page.locator('#example-name')).toHaveAttribute('aria-invalid','true');await page.locator('#example-name').fill('Example Learner');await page.getByRole('button',{name:'Validate example'}).click();await expect(page.locator('#form-result')).toContainText('No data was sent');await page.goto('/tables/');await page.locator('#table-filter').fill('nothingmatches');await expect(page.locator('#table-status')).toContainText('No resources match');await page.locator('#table-filter').fill('');await page.locator('#table-sort').click();await expect(page.locator('th[aria-sort]')).toHaveAttribute('aria-sort','ascending');
});
test('contact form explains errors, preserves entries and supports recovery',async({page})=>{
 await page.goto('/forms/');await requiredOnly(page);
 const form=page.locator('#contact-example');
 await form.locator('#contact-phone').fill('+27 11 555 0123');
 await form.locator('#contact-message').fill('Please contact me about training.');
 await form.getByRole('button',{name:'Check contact details'}).click();
 await expect(form.locator('#contact-errors')).toBeFocused();
 await expect(form.locator('#contact-errors li')).toHaveCount(2);
 await expect(form.locator('#contact-name')).toHaveAttribute('aria-invalid','true');
 await form.locator('#contact-errors').getByRole('link',{name:'Enter your name.'}).click();
 await expect(form.locator('#contact-name')).toBeFocused();
 await form.locator('#contact-name').fill('Example Learner');
 await form.locator('#contact-email').fill('not-an-email');
 await expect(form.locator('#contact-errors li')).toHaveCount(1);
 await expect(form.locator('#contact-email-error')).toBeVisible();
 await form.locator('#contact-email').fill('learner@example.com');
 await expect(form.locator('#contact-errors')).toBeHidden();
 await expect(form.locator('#contact-phone')).toHaveValue('+27 11 555 0123');
 await expect(form.locator('#contact-message')).toHaveValue('Please contact me about training.');
 await form.getByRole('button',{name:'Check contact details'}).click();
 await expect(form.locator('#contact-result')).toHaveText('Details validated. No data was sent.');
 await expect(form.locator('#contact-name')).not.toHaveAttribute('aria-invalid');
});
test('contact demo cannot submit information without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});
 const page=await context.newPage();
 for(const route of ['/forms/','/lead-capture/']){
  await page.goto(route);
  await expect(page.locator('[data-contact-example] button[type=submit]')).toBeDisabled();
  await page.locator('#contact-name').fill('Example Learner');
  await page.locator('#contact-name').press('Enter');
  await expect(page).toHaveURL(new RegExp(route+'$'));
 }
 await context.close();
});
test('lead capture pattern supports recovery without submitting data',async({page})=>{
 const sent=[];page.on('request',req=>{if(req.method()!=='GET')sent.push(req.url());});
 await page.setViewportSize({width:320,height:900});
 await page.goto('/lead-capture/');await requiredOnly(page);
 const form=page.locator('#lead-example');
 await form.locator('#lead-message').fill('We need cloud training.');
 await form.getByRole('button',{name:'Check enquiry details'}).click();
 await expect(form.locator('#contact-errors')).toBeFocused();
 await expect(form.locator('#contact-errors li')).toHaveCount(2);
 await form.locator('#contact-name').fill('Example Learner');
 await form.locator('#contact-email').fill('learner@example.com');
 await expect(form.locator('#contact-errors')).toBeHidden();
 await expect(form.locator('#lead-message')).toHaveValue('We need cloud training.');
 await form.getByRole('button',{name:'Check enquiry details'}).click();
 await expect(form.locator('#contact-result')).toHaveText('Details validated. No data was sent.');
 expect(sent).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
test('account menu uses real external destinations',async({page})=>{
 await page.goto('/');await requiredOnly(page);await page.getByLabel('Account and employee login').click();await expect(page.getByRole('link',{name:'Employee / Microsoft 365'})).toHaveAttribute('href','https://myapps.microsoft.com/');await page.keyboard.press('Escape');await expect(page.locator('.account')).not.toHaveAttribute('open','');
});
for(const width of [320,390,768,1280,1920])test(`responsive layout and mobile navigation at ${width}px`,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('/');await requiredOnly(page);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);if(width<1000){await page.getByRole('button',{name:'Open navigation'}).click();await expect(page.locator('#mobile-navigation')).toBeVisible();await page.locator('#mobile-navigation').getByRole('link',{name:'Buttons',exact:true}).click();await expect(page).toHaveURL(/buttons/);}else{await expect(page.locator('.sidebar')).toBeVisible();}await page.screenshot({path:`test-results/home-${width}.png`,fullPage:true});
});
for(const theme of ['light','dark'])test(`automated accessibility checks in ${theme} theme`,async({page})=>{
 await page.emulateMedia({colorScheme:theme});for(const route of ['/','/forms/','/lead-capture/','/motion/','/tabs/','/tables/','/cards/','/colour/','/tokens/']){await page.goto(route);if(await page.locator('#consent-banner').isVisible())await requiredOnly(page);await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});const issues=await page.evaluate(async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}});return r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)}));});expect(issues,route).toEqual([]);}
});

test('standalone components keep input controls within their container',async({page})=>{
 const tokens=await readFile(new URL('../tokens.css',import.meta.url),'utf8');
 const components=await readFile(new URL('../components.css',import.meta.url),'utf8');
 await page.setContent('<style>'+tokens+'\n'+components+'</style><div id="host" style="width:280px"><input class="sk-input" aria-label="Standalone input"><textarea class="sk-input" aria-label="Standalone textarea"></textarea></div>');
 const widths=await page.evaluate(()=>({host:document.querySelector('#host').getBoundingClientRect().width,controls:[...document.querySelectorAll('.sk-input')].map(el=>el.getBoundingClientRect().width)}));
 for(const width of widths.controls)expect(width).toBeLessThanOrEqual(widths.host);
});
test('search indexes concrete design token identifiers',async({page})=>{
 await page.goto('/');await requiredOnly(page);
 await page.getByRole('button',{name:'Search the design system'}).click();
 await page.getByRole('searchbox',{name:'Search documentation'}).fill('--sk-danger');
 await expect(page.locator('.search-result').first()).toHaveAttribute('href','/tokens/');
});

test('group swatches copy hex, fit mobile and support earlier token names and links',async({page,context})=>{
 await context.grantPermissions(['clipboard-read','clipboard-write']);
 await page.setViewportSize({width:320,height:900});
 await page.emulateMedia({colorScheme:'light'});
 await page.goto('/colour/#group-palette');
 await requiredOnly(page);
 const palette=page.locator('#group-palette');
 const skunkBlue=palette.getByRole('button',{name:/Skunk Blue/});
 await expect(page.getByRole('heading',{name:'The core palette'})).toBeVisible();
 await expect(page.locator(':target')).toContainText('Skunkworks Group palette');
 await expect(palette.getByRole('button')).toHaveCount(12);
 await expect(skunkBlue).toContainText('RGB 30, 107, 208');
 await expect(skunkBlue.locator('span')).toHaveCSS('background-color','rgb(30, 107, 208)');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);

 await skunkBlue.press('Enter');
 await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe('#1E6BD0');
 await page.getByRole('button',{name:'Switch to dark theme'}).click();
 await expect(skunkBlue.locator('span')).toHaveCSS('background-color','rgb(30, 107, 208)');
 expect(await page.evaluate(()=>{
  const style=getComputedStyle(document.documentElement);
  return ['--sk-group-skunk-blue','--sk-academy-skunk-blue'].map(name=>style.getPropertyValue(name).trim());
 })).toEqual(['#1E6BD0','#1E6BD0']);

 await page.goto('/colour/#academy-palette');
 await expect(page.locator(':target')).toHaveText('Skunkworks Group palette');
 await palette.getByRole('link',{name:'Group colour token reference'}).click();
 await expect(page).toHaveURL(/\/tokens\/#group-tokens$/);
 await expect(page.getByRole('row',{name:/--sk-group-skunk-blue/})).toContainText('#1E6BD0');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
 await page.goto('/tokens/#academy-tokens');
 await expect(page.locator(':target')).toHaveText('Skunkworks Group palette tokens');
});

for(const theme of ['light','dark'])test(`Group structural colours are neutral in ${theme} theme`,async({page})=>{
 await page.emulateMedia({colorScheme:theme});await page.goto('/');await requiredOnly(page);
 const expected=theme==='light'?'rgb(255, 255, 255)':'rgb(17, 17, 17)';
 await expect(page.locator('body')).toHaveCSS('background-color',expected);
 await expect(page.locator('.topbar')).toHaveCSS('background-color',expected);
 await expect(page.locator('.hero-visual')).toHaveCSS('background-color','rgb(17, 17, 17)');
 await expect(page.locator('.brand-feature-mark')).toHaveCSS('background-color','rgb(17, 17, 17)');
 await expect(page.locator('.hero-visual')).toHaveCSS('color','rgb(255, 255, 255)');
 await page.goto('/colour/#group-palette');
 const colours=await page.locator('#group-palette .group-ratio-bar span').evaluateAll(spans=>spans.map(s=>getComputedStyle(s).backgroundColor));
 expect(colours).toEqual(['rgb(247, 247, 245)','rgb(17, 17, 17)']);
});
