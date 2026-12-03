import { shuffle } from '@/utils/shuffle'
import { splitTokens } from '@/utils/markMistakes'

const tilePattern =
  /"(?:\\.|[^"\\\n])*"|(?<![\p{L}\p{N}_])'(?:\\.|[^'\\\n])*'|<\/?\w+>|===|!==|[=!<>+\-*/]=|=>|&&|\|\||\+\+|--|[\p{L}\p{N}_]+|[^\s\w]/gu

export const splitTiles = (code: string) => code.match(tilePattern) ?? []

const distractorPools: Record<string, string> = {
  python: 'print echo elif def return for in while True None : ; == [ ] { } ,',
  jsx: 'function return const let class props useState useEffect => == ; { } < > / . print',
  bash: 'echo ls cd cat rm mkdir touch chmod sudo print - + > | ; $',
  java: 'public static void int String new return if else System out println printf ; { } == .',
}
const fallbackPool = 'print return ; : { } ( ) = =='

const DISTRACTOR_COUNT = 3

export function buildCodeTiles(code: string, language: string) {
  const used = new Set(splitTokens(code))
  const distractors = shuffle((distractorPools[language] ?? fallbackPool).split(' '))
    .filter((tile) => !splitTokens(tile).every((token) => used.has(token)))
    .slice(0, DISTRACTOR_COUNT)
  return [...splitTiles(code), ...distractors]
}
