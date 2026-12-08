import type { Page } from '@playwright/test'
import { join } from 'node:path'

// Keep a screenshot as evidence. When run from koba-verify, it goes in that evidence folder.
export async function evidence(page: Page, name: string) {
  const dir = process.env.KOBA_EVIDENCE_DIR ?? join('node_modules', '.tmp', 'evidence')
  await page.screenshot({ path: join(dir, `${name}.png`), fullPage: true })
}
