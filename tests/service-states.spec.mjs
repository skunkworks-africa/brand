import {expect,test} from '@playwright/test';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);

test('service states are readable, responsive and accessible in both themes',async({page})=>{
 await page.goto('/service-states/');
 await page.getByRole('button',{name:'Required only',exact:true}).first().click();
 await expect(page.locator('.state-grid .sk-state')).toHaveCount(4);
 await expect(page.getByRole('progressbar',{name:'Loading resources'})).toBeVisible();
 await expect(page.getByRole('heading',{name:'We couldn’t load your resources'})).toBeVisible();
 for(const width of [320,768,1440]){
  await page.setViewportSize({width,height:900});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
 for(const theme of ['light','dark']){
  await page.evaluate(value=>document.documentElement.dataset.theme=value,theme);
  expect(await page.evaluate(async()=>(await axe.run('#main')).violations)).toEqual([]);
 }
 await page.getByRole('link',{name:'Explore resources'}).focus();
 await expect(page.getByRole('link',{name:'Explore resources'})).toBeFocused();
});

test('state examples remain available without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});
 const page=await context.newPage();
 await page.goto('/service-states/');
 await expect(page.locator('.state-grid .sk-state')).toHaveCount(4);
 await expect(page.getByRole('progressbar',{name:'Loading resources'})).toBeVisible();
 await context.close();
});
