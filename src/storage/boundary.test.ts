import { expect, test } from 'vitest'

// tsconfig.app.json は node の型を持たないので、Vite の glob でソースを文字列として読む
const sources = import.meta.glob<string>(['/src/**/*.ts', '/src/**/*.tsx'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

test('画面は IndexedDB を直接使わない', () => {
  const outside = Object.entries(sources).filter(([path]) => !path.startsWith('/src/storage/'))
  expect(outside.length).toBeGreaterThan(0)
  const offenders = outside
    .filter(([, text]) => /indexedDB/.test(text) || /\bidb\b/.test(text))
    .map(([path]) => path)
  expect(offenders).toEqual([])
})
