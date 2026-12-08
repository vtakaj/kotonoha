import { expect, test } from 'vitest'
import { createAttempt, listAttempts, saveAttempt, type Attempt } from './attemptRepository.ts'

test('a saved attempt can be read back', async () => {
  const saved = createAttempt('phrase-1', 'ok')
  await saveAttempt(saved)
  const other = createAttempt('phrase-2', 'ng')
  await saveAttempt(other)

  const all = await listAttempts()
  const found = all.find((a) => a.id === saved.id)

  expect(found).toEqual(saved)
  expect(found?.phraseId).toBe('phrase-1')
  expect(found?.result).toBe('ok')
  expect(found?.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/)
  expect(new Date(found!.at).toISOString()).toBe(found?.at)
  expect(all.find((a) => a.id === other.id)?.result).toBe('ng')
})

test('an unknown result is refused', async () => {
  expect(() => createAttempt('phrase-1', 'maybe' as never)).toThrow()

  const bad: Attempt = {
    id: crypto.randomUUID(),
    phraseId: 'phrase-1',
    result: 'maybe' as never,
    at: new Date().toISOString(),
  }
  await expect(saveAttempt(bad)).rejects.toThrow()
  expect((await listAttempts()).find((a) => a.id === bad.id)).toBeUndefined()
})
