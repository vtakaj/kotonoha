import { expect, test } from 'vitest'
import { createPhrase, listPhrases, savePhrase } from './phraseRepository.ts'

test('a saved phrase can be read back', async () => {
  const saved = createPhrase('  おはよう  ', '\tGood morning \n')
  await savePhrase(saved)

  const all = await listPhrases()
  const found = all.find((p) => p.id === saved.id)

  expect(found).toEqual(saved)
  expect(found?.native).toBe('おはよう')
  expect(found?.target).toBe('Good morning')
  expect(found?.nativeLang).toBe('ja')
  expect(found?.targetLang).toBe('en')
  expect(found?.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)
  expect(new Date(found!.createdAt).toISOString()).toBe(found?.createdAt)
})
