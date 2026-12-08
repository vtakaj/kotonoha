import { expect, test, type Page } from '@playwright/test'
import { evidence } from './evidence.ts'

async function register(page: Page, native: string, target: string) {
  await page.getByLabel('母国語').fill(native)
  await page.getByLabel('学習中の言語').fill(target)
  await page.getByRole('button', { name: '登録' }).click()
}

test('shows the empty-list message at first', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('まだフレーズがありません')).toBeVisible()
})

test('a registered phrase appears in the list', async ({ page }) => {
  await page.goto('/')
  await register(page, 'ありがとう', 'Thank you')

  const items = page.getByRole('listitem')
  await expect(items).toHaveCount(1)
  await expect(items.first()).toContainText('ありがとう')
  await expect(items.first()).toContainText('Thank you')
  await expect(page.getByText('まだフレーズがありません')).toHaveCount(0)

  await expect(page.getByLabel('母国語')).toHaveValue('')
  await expect(page.getByLabel('学習中の言語')).toHaveValue('')

  await evidence(page, '001-list')
})

test('it remains after a reload', async ({ page }) => {
  await page.goto('/')
  await register(page, 'ありがとう', 'Thank you')
  await expect(page.getByRole('listitem')).toHaveCount(1)

  await page.reload()

  const items = page.getByRole('listitem')
  await expect(items).toHaveCount(1)
  await expect(items.first()).toContainText('ありがとう')
  await expect(items.first()).toContainText('Thank you')
})

test('nothing is registered when a field is empty', async ({ page }) => {
  await page.goto('/')
  const message = page.getByText('両方の欄を入力してください')
  const items = page.getByRole('listitem')

  await register(page, '', 'Thank you')
  await expect(message).toBeVisible()
  await expect(items).toHaveCount(0)

  await page.reload()
  await register(page, 'ありがとう', '')
  await expect(message).toBeVisible()
  await expect(items).toHaveCount(0)

  await page.reload()
  await register(page, '   ', '   ')
  await expect(message).toBeVisible()
  await expect(items).toHaveCount(0)

  await page.reload()
  await expect(page.getByText('まだフレーズがありません')).toBeVisible()
})

test('newer phrases appear at the top', async ({ page }) => {
  await page.goto('/')
  await register(page, 'ひとつめ', 'first')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await register(page, 'ふたつめ', 'second')
  const items = page.getByRole('listitem')
  await expect(items).toHaveCount(2)
  await expect(items.nth(0)).toContainText('ふたつめ')
  await expect(items.nth(1)).toContainText('ひとつめ')
})
