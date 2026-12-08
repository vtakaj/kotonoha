import type { Page } from '@playwright/test'
import { join } from 'node:path'

// 証拠のスクリーンショットを残す。koba-verify から実行されたときは、その証拠のフォルダに置く。
export async function evidence(page: Page, name: string) {
  const dir = process.env.KOBA_EVIDENCE_DIR ?? join('node_modules', '.tmp', 'evidence')
  await page.screenshot({ path: join(dir, `${name}.png`), fullPage: true })
}
