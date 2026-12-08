import { useEffect, useState } from 'react'
import type { Phrase } from './storage/phraseRepository.ts'

const REVEAL_MS = 5000

type Props = {
  phrases: Phrase[]
  onExit: () => void
}

function Practice({ phrases, onExit }: Props) {
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [done, setDone] = useState(false)

  // Re-runs on every phrase change, so each phrase gets a fresh 5 seconds.
  useEffect(() => {
    if (done || revealed) return
    const timer = setTimeout(() => setRevealed(true), REVEAL_MS)
    return () => clearTimeout(timer)
  }, [index, revealed, done])

  if (done) {
    return (
      <section>
        <p>おつかれさまでした</p>
        <button type="button" onClick={onExit}>
          一覧に戻る
        </button>
      </section>
    )
  }

  const phrase = phrases[index]
  const isLast = index === phrases.length - 1

  function next() {
    if (isLast) {
      setDone(true)
    } else {
      setIndex(index + 1)
      setRevealed(false)
    }
  }

  return (
    <section>
      <div>{phrase.native}</div>
      {revealed ? (
        <>
          <div>{phrase.target}</div>
          <button type="button" onClick={next}>
            {isLast ? '終わる' : '次へ'}
          </button>
        </>
      ) : (
        <button type="button" onClick={() => setRevealed(true)}>
          答えを見る
        </button>
      )}
    </section>
  )
}

export default Practice
