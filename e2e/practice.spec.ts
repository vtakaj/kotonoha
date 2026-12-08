import { expect, test, type Page } from '@playwright/test'
import { evidence } from './evidence.ts'

async function register(page: Page, native: string, target: string) {
  const before = await page.getByRole('listitem').count()
  await page.getByLabel('母国語').fill(native)
  await page.getByLabel('学習中の言語').fill(target)
  await page.getByRole('button', { name: '登録' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(before + 1)
}

// Newest first in the list, so practice shows 'second' and then 'first'.
async function registerTwo(page: Page) {
  await register(page, 'ひとつめ', 'first')
  await register(page, 'ふたつめ', 'second')
}

test.beforeEach(async ({ page }) => {
  await page.clock.install()
})

test('no practice button when there are no phrases', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByText('まだフレーズがありません')).toBeVisible()
  await expect(page.getByRole('button', { name: '練習する' })).toHaveCount(0)
})

test('practice starts with the answer hidden', async ({ page }) => {
  await page.goto('/')
  await registerTwo(page)
  await page.getByRole('button', { name: '練習する' }).click()

  await expect(page.getByText('ふたつめ')).toBeVisible()
  await expect(page.getByText('second')).toHaveCount(0)
  await expect(page.getByRole('button', { name: '答えを見る' })).toBeVisible()
  await evidence(page, '002-hidden')
})

test('the answer appears after 5 seconds', async ({ page }) => {
  await page.goto('/')
  await register(page, 'ありがとう', 'Thank you')
  await page.getByRole('button', { name: '練習する' }).click()
  await expect(page.getByText('ありがとう')).toBeVisible()

  await page.clock.runFor(4900)
  await expect(page.getByText('Thank you')).toHaveCount(0)

  await page.clock.runFor(100)
  await expect(page.getByText('Thank you')).toBeVisible()
  await expect(page.getByRole('button', { name: '終わる' })).toBeVisible()
})

test('the answer can be revealed early', async ({ page }) => {
  await page.goto('/')
  await registerTwo(page)
  await page.getByRole('button', { name: '練習する' }).click()
  await expect(page.getByText('second')).toHaveCount(0)

  await page.clock.runFor(1000)
  await page.getByRole('button', { name: '答えを見る' }).click()

  await expect(page.getByText('second')).toBeVisible()
  await expect(page.getByText('ふたつめ')).toBeVisible()
  await expect(page.getByRole('button', { name: '次へ' })).toBeVisible()
  await evidence(page, '002-revealed')
})

test('the next phrase starts hidden with a fresh timer', async ({ page }) => {
  await page.goto('/')
  await registerTwo(page)
  await page.getByRole('button', { name: '練習する' }).click()

  await page.clock.runFor(5000)
  await expect(page.getByText('second')).toBeVisible()
  await page.getByRole('button', { name: '次へ' }).click()

  await expect(page.getByText('ひとつめ')).toBeVisible()
  await expect(page.getByText('first')).toHaveCount(0)

  await page.clock.runFor(4900)
  await expect(page.getByText('first')).toHaveCount(0)

  await page.clock.runFor(100)
  await expect(page.getByText('first')).toBeVisible()
  await expect(page.getByRole('button', { name: '終わる' })).toBeVisible()
})

test('practice ends and returns to the list', async ({ page }) => {
  await page.goto('/')
  await register(page, 'ありがとう', 'Thank you')
  await page.getByRole('button', { name: '練習する' }).click()

  await page.clock.runFor(5000)
  await page.getByRole('button', { name: '終わる' }).click()
  await expect(page.getByText('おつかれさまでした')).toBeVisible()

  await page.getByRole('button', { name: '一覧に戻る' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  await expect(page.getByLabel('母国語')).toBeVisible()
  await expect(page.getByLabel('学習中の言語')).toBeVisible()
  await expect(page.getByRole('button', { name: '登録' })).toBeVisible()
})
