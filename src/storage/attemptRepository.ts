import { open } from './db.ts'

// A string rather than a boolean so that more values can be added later
export type AttemptResult = 'ok' | 'ng'

export type Attempt = {
  id: string
  phraseId: string
  result: AttemptResult
  at: string
}

function assertResult(result: string): void {
  if (result !== 'ok' && result !== 'ng') {
    throw new Error(`Unknown attempt result: ${result}`)
  }
}

export function createAttempt(phraseId: string, result: AttemptResult): Attempt {
  assertResult(result)
  return {
    id: crypto.randomUUID(),
    phraseId,
    result,
    at: new Date().toISOString(),
  }
}

export async function saveAttempt(attempt: Attempt): Promise<void> {
  assertResult(attempt.result)
  const db = await open()
  try {
    await db.put('attempts', attempt)
  } finally {
    db.close()
  }
}

export async function listAttempts(): Promise<Attempt[]> {
  const db = await open()
  try {
    return await db.getAll('attempts')
  } finally {
    db.close()
  }
}
