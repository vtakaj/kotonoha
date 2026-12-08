import { render, screen, act } from '@testing-library/react'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import Practice from './Practice.tsx'
import type { Phrase } from './storage/phraseRepository.ts'

const phrases: Phrase[] = [
  {
    id: 'a',
    native: 'ありがとう',
    target: 'Thank you',
    nativeLang: 'ja',
    targetLang: 'en',
    createdAt: '2026-01-02T00:00:00.000Z',
  },
]

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

test('the timer is cleared when the view is closed', () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  const { unmount } = render(<Practice phrases={phrases} onExit={() => {}} />)
  expect(screen.queryByText('Thank you')).toBeNull()
  expect(vi.getTimerCount()).toBe(1)

  unmount()

  expect(vi.getTimerCount()).toBe(0)
  act(() => {
    vi.advanceTimersByTime(10_000)
  })
  expect(errorSpy).not.toHaveBeenCalled()
  errorSpy.mockRestore()
})
