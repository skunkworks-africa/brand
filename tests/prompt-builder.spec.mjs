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
  await expect(page.getByLabel('Prompt', {exact: true})).toHaveValue(/French[\s\S]*Windows 11 Pro[\s\S]*Skunkworks Africa[\s\S]*#03033A/);
  await page.getByLabel('Language or regional variant').fill('');
  await page.getByRole('button', {name: 'Create prompt'}).click();
  await expect(page.getByLabel('Prompt', {exact: true})).toHaveValue('');
  await expect(page.getByRole('status')).toHaveText('Enter the audience language.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});
