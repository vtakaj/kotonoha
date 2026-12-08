import { openDB, type DBSchema } from 'idb'
import type { Phrase } from './phraseRepository.ts'
import type { Attempt } from './attemptRepository.ts'

interface KotonohaDB extends DBSchema {
  phrases: { key: string; value: Phrase }
  attempts: { key: string; value: Attempt; indexes: { phraseId: string } }
}

// Carried over when moving to a server in stage 2. Do not change the name. The version only goes up.
const DB_NAME = 'kotonoha'
const DB_VERSION = 2

export function open() {
  return openDB<KotonohaDB>(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion) {
      if (oldVersion < 1) {
        db.createObjectStore('phrases', { keyPath: 'id' })
      }
      if (oldVersion < 2) {
        const attempts = db.createObjectStore('attempts', { keyPath: 'id' })
        attempts.createIndex('phraseId', 'phraseId')
      }
    },
  })
}
