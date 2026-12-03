import { storage } from './storage'

export type CodeMode = 'typing' | 'blocks'

const STORAGE_KEY = 'polycode.codeMode'

export function getCodeMode(): CodeMode {
  return storage.get(STORAGE_KEY) === 'blocks' ? 'blocks' : 'typing'
}

export function setCodeMode(mode: CodeMode) {
  storage.set(STORAGE_KEY, mode)
}
