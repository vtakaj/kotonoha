import { expect, test, type Page } from '@playwright/test'
import { evidence } from './evidence.ts'

async function register(page: Page, native: string, target: string) {
  await page.getByLabel('母国語').fill(native)
  await page.getByLabel('学習中の言語').fill(target)
  await page.getByRole('button', { name: '登録' }).click()
}

test('最初は空の案内が出る', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('まだフレーズがありません')).toBeVisible()
})

test('登録したフレーズが一覧に出る', async ({ page }) => {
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

test('再読み込みしても残る', async ({ page }) => {
  await page.goto('/')
  await register(page, 'ありがとう', 'Thank you')
  await expect(page.getByRole('listitem')).toHaveCount(1)

  await page.reload()

  const items = page.getByRole('listitem')
  await expect(items).toHaveCount(1)
  await expect(items.first()).toContainText('ありがとう')
  await expect(items.first()).toContainText('Thank you')
})

test('空の欄があると登録されない', async ({ page }) => {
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

test('新しいものが上に出る', async ({ page }) => {
  await page.goto('/')
  await register(page, 'ひとつめ', 'first')
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await register(page, 'ふたつめ', 'second')
  const items = page.getByRole('listitem')
  await expect(items).toHaveCount(2)
  await expect(items.nth(0)).toContainText('ふたつめ')
  await expect(items.nth(1)).toContainText('ひとつめ')
})
