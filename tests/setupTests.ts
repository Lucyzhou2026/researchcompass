import '@testing-library/jest-dom'
import { TextDecoder, TextEncoder } from 'util'

;(globalThis as any).TextEncoder = TextEncoder
;(globalThis as any).TextDecoder = TextDecoder

if (typeof window !== 'undefined' && typeof window.scrollTo !== 'function') {
  window.scrollTo = (() => {}) as any
}
