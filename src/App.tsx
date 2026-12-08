import { useEffect, useState, type FormEvent } from 'react'
import Practice from './Practice.tsx'
import { listAttempts, type Attempt } from './storage/attemptRepository.ts'
import { createPhrase, listPhrases, savePhrase, type Phrase } from './storage/phraseRepository.ts'

type Counts = Record<string, { total: number; ok: number }>

function tally(attempts: Attempt[]): Counts {
  const counts: Counts = {}
  for (const a of attempts) {
    const c = (counts[a.phraseId] ??= { total: 0, ok: 0 })
    c.total += 1
    if (a.result === 'ok') c.ok += 1
  }
  return counts
}

function App() {
  const [phrases, setPhrases] = useState<Phrase[]>([])
  const [loaded, setLoaded] = useState(false)
  const [native, setNative] = useState('')
  const [target, setTarget] = useState('')
  const [error, setError] = useState('')
  const [practicing, setPracticing] = useState(false)
  const [counts, setCounts] = useState<Counts>({})

  async function leavePractice() {
    setCounts(tally(await listAttempts()))
    setPracticing(false)
  }

  useEffect(() => {
    let active = true
    Promise.all([listPhrases(), listAttempts()]).then(([all, attempts]) => {
      if (active) {
        setPhrases(all)
        setCounts(tally(attempts))
        setLoaded(true)
      }
    })
    return () => {
      active = false
    }
  }, [])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (native.trim() === '' || target.trim() === '') {
      setError('両方の欄を入力してください')
      return
    }
    setError('')
    await savePhrase(createPhrase(native, target))
    setPhrases(await listPhrases())
    setNative('')
    setTarget('')
  }

  if (practicing) {
    return (
      <main>
        <h1>kotonoha</h1>
        <Practice phrases={phrases} onExit={leavePractice} />
      </main>
    )
  }

  return (
    <main>
      <h1>kotonoha</h1>
      <p>覚えたいフレーズを、そらで言えるまで。</p>
      <form onSubmit={onSubmit}>
        <label>
          母国語
          <input value={native} onChange={(e) => setNative(e.target.value)} />
        </label>
        <label>
          学習中の言語
          <input value={target} onChange={(e) => setTarget(e.target.value)} />
        </label>
        <button type="submit">登録</button>
        {error && <p role="alert">{error}</p>}
      </form>
      {loaded && phrases.length === 0 && <p>まだフレーズがありません</p>}
      {phrases.length > 0 && (
        <button type="button" onClick={() => setPracticing(true)}>
          練習する
        </button>
      )}
      {phrases.length > 0 && (
        <ul>
          {phrases.map((p) => (
            <li key={p.id}>
              <div>{p.native}</div>
              <div>{p.target}</div>
              {counts[p.id] && (
                <div>
                  練習 {counts[p.id].total} 回・言えた {counts[p.id].ok} 回
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
