import { expect, test } from 'vitest'
import { listPhrases, type Phrase } from './phraseRepository.ts'
import { listAttempts } from './attemptRepository.ts'

function request<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
}

test('phrases survive the upgrade to version 2', async () => {
  await request(indexedDB.deleteDatabase('kotonoha') as IDBRequest<unknown>)

  const phrase: Phrase = {
    id: 'old-1',
    native: 'ありがとう',
    target: 'Thank you',
    nativeLang: 'ja',
    targetLang: 'en',
    createdAt: '2026-01-02T00:00:00.000Z',
  }

  // Build the version 1 database with raw IndexedDB, as the earlier release did
  const v1 = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('kotonoha', 1)
    req.onupgradeneeded = () => {
      req.result.createObjectStore('phrases', { keyPath: 'id' })
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  await request(v1.transaction('phrases', 'readwrite').objectStore('phrases').put(phrase))
  v1.close()

  // Reading through the gateway opens it at version 2
  expect(await listPhrases()).toEqual([phrase])
  expect(await listAttempts()).toEqual([])

  const v2 = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open('kotonoha')
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  try {
    expect(v2.version).toBe(2)
    expect(Array.from(v2.objectStoreNames).sort()).toEqual(['attempts', 'phrases'])
    const store = v2.transaction('attempts').objectStore('attempts')
    expect(store.keyPath).toBe('id')
    expect(Array.from(store.indexNames)).toContain('phraseId')
    expect(store.index('phraseId').keyPath).toBe('phraseId')
  } finally {
    v2.close()
  }
})
