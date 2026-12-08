import { expect, test } from '@playwright/test'
import { evidence } from './evidence.ts'

test('トップ画面に見出しが出る', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('kotonoha')
  await evidence(page, 'smoke-top')
})
