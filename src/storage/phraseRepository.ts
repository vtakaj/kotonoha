import { open } from './db.ts'

export type Phrase = {
  id: string
  native: string
  target: string
  nativeLang: string
  targetLang: string
  createdAt: string
}

const STORE = 'phrases'

// Make it monotonically increasing so that createdAt shows the registration order even for consecutive registrations in the same millisecond
let lastTime = 0

export function createPhrase(native: string, target: string): Phrase {
  lastTime = Math.max(Date.now(), lastTime + 1)
  return {
    id: crypto.randomUUID(),
    native: native.trim(),
    target: target.trim(),
    nativeLang: 'ja',
    targetLang: 'en',
    createdAt: new Date(lastTime).toISOString(),
  }
}

export async function savePhrase(phrase: Phrase): Promise<void> {
  const db = await open()
  try {
    await db.put(STORE, phrase)
  } finally {
    db.close()
  }
}

// Newest first
export async function listPhrases(): Promise<Phrase[]> {
  const db = await open()
  try {
    const all = await db.getAll(STORE)
    return all.sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))
  } finally {
    db.close()
  }
}
