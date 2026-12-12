import {expect, test} from '@playwright/test';

test('market, custom language and brand descriptor generate a usable prompt on mobile', async ({page}) => {
  await page.setViewportSize({width: 320, height: 900});
  await page.goto('/prompt-builder/');
  await expect(page.locator('#custom')).toBeHidden();
  await page.getByLabel('Market').selectOption('Portugal');
  await expect(page.getByLabel('Audience language')).toHaveValue('Portuguese (Portugal)');
  await page.getByLabel('Audience language').selectOption('Other / specify');
  await expect(page.getByLabel('Language or regional variant')).toBeVisible();
  await page.getByLabel('Language or regional variant').fill('French');
  await page.getByLabel('Product or service').fill('Windows 11 Pro');
  await page.getByLabel('Country, division or page label').fill('Skunkworks Africa');
  await page.getByRole('button', {name: 'Create prompt'}).click();
  await expect(page.getByLabel('Prompt', {exact: true})).toHaveValue(/French[\s\S]*Windows 11 Pro[\s\S]*Skunkworks Africa[\s\S]*monochrome first[\s\S]*#111111/);
  await page.getByLabel('Language or regional variant').fill('');
  await page.getByRole('button', {name: 'Create prompt'}).click();
  await expect(page.getByLabel('Prompt', {exact: true})).toHaveValue('');
  await expect(page.locator('#status')).toHaveText('Enter the audience language.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});


test('shares site navigation, theme, footer and search discovery', async ({page}) => {
  await page.setViewportSize({width: 390, height: 844});
  await page.goto('/prompt-builder/');
  await expect(page.locator('.topbar .brand')).toBeVisible();
  await expect(page.locator('footer').getByRole('link', {name: 'Skunkworks Africa'})).toHaveAttribute('href', 'https://www.skunkworks.africa/');
  await page.getByRole('button', {name: 'Open navigation'}).click();
  await expect(page.getByRole('dialog', {name: 'Explore the system'}).getByRole('link', {name: 'Brand prompt builder'})).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', {name: 'Close navigation'}).click();
  await page.getByRole('button', {name: /Switch to (light|dark) theme/}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', /light|dark/);
  await expect(page.getByRole('heading', {name: 'Brand prompt builder', level: 1})).toBeVisible();
});


test('changing a brief prevents copying a stale prompt', async ({page}) => {
  await page.goto('/prompt-builder/');
  await page.getByLabel('Product or service').fill('Windows 11 Pro');
  await page.getByRole('button', {name: 'Create prompt'}).click();
  await expect(page.getByLabel('Prompt', {exact: true})).toHaveValue(/Windows 11 Pro/);
  await page.getByLabel('Product or service').fill('Microsoft 365');
  await expect(page.getByLabel('Prompt', {exact: true})).toHaveValue('');
  await expect(page.locator('#status')).toHaveText('Your brief changed. Create the prompt again.');
  await page.getByRole('button', {name: 'Copy prompt'}).click();
  await expect(page.locator('#status')).toHaveText('Create a prompt first.');
  await page.getByRole('button', {name: 'Create prompt'}).click();
  await expect(page.getByLabel('Prompt', {exact: true})).toHaveValue(/Microsoft 365/);
});

test('monochrome prompt is default; Qatar accent is explicitly scoped and switching invalidates output', async ({page})=>{
 await page.goto('/prompt-builder/');
 await page.getByLabel('Creative brief').fill('Use decorative blue backgrounds');
 await page.getByRole('button',{name:'Create prompt'}).click();
 const output=page.getByLabel('Prompt',{exact:true});
 await expect(output).toHaveValue(/monochrome first[\s\S]*#111111[\s\S]*#F7F7F5[\s\S]*No Ink Navy[\s\S]*override conflicting/);
 expect(await output.inputValue()).not.toMatch(/#03033A|#1E6BD0|#F24208|#8A1538/i);
 await page.getByLabel('Market').selectOption('Qatar');
 await expect(output).toHaveValue('');
 await expect(page.getByLabel('Audience language')).toHaveValue('Arabic (Qatar)');
 await page.getByRole('button',{name:'Create prompt'}).click();
 await expect(output).toHaveValue(/Qatar maroon #8A1538[\s\S]*maximum 10%[\s\S]*RTL/);
 await page.getByLabel('Market').selectOption('Namibia');
 await expect(output).toHaveValue('');
 await page.getByRole('button',{name:'Create prompt'}).click();
 expect(await output.inputValue()).not.toMatch(/#8A1538/i);
 await expect(output).toHaveValue(/separately documented, approved regional accent/);
});
