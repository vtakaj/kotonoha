import { expect, test } from '@playwright/test'
import { evidence } from './evidence.ts'

test('the top screen shows the heading', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('kotonoha')
  await evidence(page, 'smoke-top')
})
