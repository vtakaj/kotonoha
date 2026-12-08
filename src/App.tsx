import { useEffect, useState, type FormEvent } from 'react'
import Practice from './Practice.tsx'
import { createPhrase, listPhrases, savePhrase, type Phrase } from './storage/phraseRepository.ts'

function App() {
  const [phrases, setPhrases] = useState<Phrase[]>([])
  const [loaded, setLoaded] = useState(false)
  const [native, setNative] = useState('')
  const [target, setTarget] = useState('')
  const [error, setError] = useState('')
  const [practicing, setPracticing] = useState(false)

  useEffect(() => {
    let active = true
    listPhrases().then((all) => {
      if (active) {
        setPhrases(all)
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
        <Practice phrases={phrases} onExit={() => setPracticing(false)} />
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
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
