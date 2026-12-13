import { translateOnDevice, translatePhrase } from "../heart-bridge-messenger/messenger-core.mjs"
import { rows, twoSetKey } from "./quest-core.mjs"
import { findLessonTranslation } from "./mission-dictionary.mjs"

const initial = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"]
const medial = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"]
const final = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"]
const compound = { ㅘ:"ㅗㅏ",ㅙ:"ㅗㅐ",ㅚ:"ㅗㅣ",ㅝ:"ㅜㅓ",ㅞ:"ㅜㅔ",ㅟ:"ㅜㅣ",ㅢ:"ㅡㅣ",
  ㄳ:"ㄱㅅ",ㄵ:"ㄴㅈ",ㄶ:"ㄴㅎ",ㄺ:"ㄹㄱ",ㄻ:"ㄹㅁ",ㄼ:"ㄹㅂ",ㄽ:"ㄹㅅ",ㄾ:"ㄹㅌ",ㄿ:"ㄹㅍ",ㅀ:"ㄹㅎ",ㅄ:"ㅂㅅ" }
const keys = new Map(rows.flat().flatMap(code => [[twoSetKey(code), {code, shift:false}],
  ...(twoSetKey(code, true) !== twoSetKey(code) ? [[twoSetKey(code, true), {code, shift:true}]] : [])]))
export const normalizePractice = text => text.normalize("NFC").trim().replace(/\s+/gu, " ")
export function typingUnits(text) {
  return [...text.normalize("NFC")].flatMap(char => {
    const n = char.codePointAt(0) - 0xac00
    if (n < 0 || n >= 11172) return [...(compound[char] ?? char)]
    const middle = medial[Math.floor(n / 28) % 21], end = final[n % 28]
    return [initial[Math.floor(n / 588)], ...(compound[middle] ?? middle), ...(compound[end] ?? end)]
  })
}
export function nextPracticeKey(target, typed, enabled = true) {
  if (!enabled) return null
  const expected = typingUnits(target)
  if (typed.some((key, i) => key !== expected[i])) return { correction:true }
  const value = expected[typed.length]
  return value === undefined ? null : { value, ...(keys.get(value) ?? {}) }
}
export function koreanTarget(text) {
  if (typeof text !== "string" || text.length > 500) return null
  const value = normalizePractice(text)
  return /\p{Script=Hangul}/u.test(value) && !/[\p{Cc}\p{Cf}]/u.test(value) ? value : null
}
export function findPracticeDictionaryTarget(text, from) {
  if (typeof text !== "string" || text.length > 500 || !text.trim()) return null
  if (from === "ko") {
    const target = koreanTarget(text)
    return target && { target, kind:"original" }
  }
  const lesson = findLessonTranslation(text, from)
  if (lesson) return { target:lesson, kind:"lesson" }
  const phrase = translatePhrase(text, from, "ko")
  if (phrase) return { target:phrase.text, kind:"phrase" }
  return null
}

export async function resolvePracticeTarget(text, from, Translator) {
  const known = findPracticeDictionaryTarget(text, from)
  if (known || from === "ko" || typeof text !== "string" || text.length > 500 || !text.trim()) return known
  // Unregistered text can use an already available on-device model.
  const translation = await translateOnDevice(Translator, text, from, "ko")
  const target = koreanTarget(translation)
  if (target && normalizePractice(text) !== target) return { target, kind:"device" }
  return null
}
