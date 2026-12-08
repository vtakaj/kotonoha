import { expect, test } from 'vitest'

// tsconfig.app.json has no node types, so read the sources as strings with Vite's glob
const sources = import.meta.glob<string>(['/src/**/*.ts', '/src/**/*.tsx'], {
  query: '?raw',
  import: 'default',
  eager: true,
})

test('the screen does not use IndexedDB directly', () => {
  const outside = Object.entries(sources).filter(([path]) => !path.startsWith('/src/storage/'))
  expect(outside.length).toBeGreaterThan(0)
  const offenders = outside
    .filter(([, text]) => /indexedDB/.test(text) || /\bidb\b/.test(text))
    .map(([path]) => path)
  expect(offenders).toEqual([])
})
