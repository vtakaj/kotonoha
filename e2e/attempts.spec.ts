import { expect, test, type Page } from '@playwright/test'
import { evidence } from './evidence.ts'

async function register(page: Page, native: string, target: string) {
  const before = await page.getByRole('listitem').count()
  await page.getByLabel('母国語').fill(native)
  await page.getByLabel('学習中の言語').fill(target)
  await page.getByRole('button', { name: '登録' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(before + 1)
}

async function startPractice(page: Page) {
  await page.goto('/')
  await register(page, 'ありがとう', 'Thank you')
  await page.getByRole('button', { name: '練習する' }).click()
  await expect(page.getByText('ありがとう')).toBeVisible()
}

async function backToList(page: Page) {
  await page.getByRole('button', { name: '終わる' }).click()
  await page.getByRole('button', { name: '一覧に戻る' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
}

test.beforeEach(async ({ page }) => {
  await page.clock.install()
})

test('mark buttons appear with the answer', async ({ page }) => {
  await startPractice(page)
  await expect(page.getByRole('button', { name: '言えた', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: '言えなかった' })).toHaveCount(0)

  await page.clock.runFor(5000)
  await expect(page.getByText('Thank you')).toBeVisible()
  await expect(page.getByRole('button', { name: '言えた', exact: true })).toBeVisible()
  await expect(page.getByRole('button', { name: '言えなかった' })).toBeVisible()
  const said = await page.getByRole('button', { name: '言えた', exact: true }).boundingBox()
  const notSaid = await page.getByRole('button', { name: '言えなかった' }).boundingBox()
  const finish = await page.getByRole('button', { name: '終わる' }).boundingBox()
  expect(said!.y + said!.height).toBeLessThanOrEqual(finish!.y)
  expect(notSaid!.y + notSaid!.height).toBeLessThanOrEqual(finish!.y)
  await evidence(page, '003-mark')
})

test('marking a phrase as said', async ({ page }) => {
  await page.goto('/')
  await register(page, 'ひとつめ', 'first')
  await register(page, 'ふたつめ', 'second')
  await page.getByRole('button', { name: '練習する' }).click()
  await page.clock.runFor(5000)

  await page.getByRole('button', { name: '言えた', exact: true }).click()
  await expect(page.getByText('記録しました')).toBeVisible()
  await expect(page.getByRole('button', { name: '言えた', exact: true })).toHaveCount(0)
  await expect(page.getByRole('button', { name: '言えなかった' })).toHaveCount(0)

  await page.getByRole('button', { name: '次へ' }).click()
  await expect(page.getByText('ひとつめ')).toBeVisible()
  await expect(page.getByText('first')).toHaveCount(0)
  await expect(page.getByText('記録しました')).toHaveCount(0)
})

test('the count appears in the list and survives a reload', async ({ page }) => {
  await startPractice(page)
  await page.clock.runFor(5000)
  await page.getByRole('button', { name: '言えた', exact: true }).click()
  await expect(page.getByText('記録しました')).toBeVisible()
  await backToList(page)

  await expect(page.getByText('練習 1 回・言えた 1 回')).toBeVisible()
  await evidence(page, '003-count')

  await page.reload()
  await expect(page.getByText('練習 1 回・言えた 1 回')).toBeVisible()
})

test('a phrase that could not be said', async ({ page }) => {
  await startPractice(page)
  await page.clock.runFor(5000)
  await page.getByRole('button', { name: '言えなかった' }).click()
  await expect(page.getByText('記録しました')).toBeVisible()
  await backToList(page)

  await expect(page.getByText('練習 1 回・言えた 0 回')).toBeVisible()
})

test('no mark, no record', async ({ page }) => {
  await page.goto('/')
  await register(page, 'ひとつめ', 'first')
  await register(page, 'ふたつめ', 'second')
  await page.getByRole('button', { name: '練習する' }).click()
  await page.clock.runFor(5000)
  await page.getByRole('button', { name: '次へ' }).click()
  await page.clock.runFor(5000)
  await page.getByRole('button', { name: '終わる' }).click()
  await page.getByRole('button', { name: '一覧に戻る' }).click()

  await expect(page.getByRole('listitem')).toHaveCount(2)
  await expect(page.getByText(/練習 \d+ 回/)).toHaveCount(0)
})
