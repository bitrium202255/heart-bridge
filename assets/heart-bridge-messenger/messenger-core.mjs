const initial = [..."ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"]
const medial = [..."ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ"]
const final = ["", ..."ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ"]
const vowels = { "ㅗㅏ":"ㅘ", "ㅗㅐ":"ㅙ", "ㅗㅣ":"ㅚ", "ㅜㅓ":"ㅝ", "ㅜㅔ":"ㅞ", "ㅜㅣ":"ㅟ", "ㅡㅣ":"ㅢ", "ㅘㅣ":"ㅙ", "ㅝㅣ":"ㅞ" }
const ends = { "ㄱㅅ":"ㄳ","ㄴㅈ":"ㄵ","ㄴㅎ":"ㄶ","ㄹㄱ":"ㄺ","ㄹㅁ":"ㄻ","ㄹㅂ":"ㄼ","ㄹㅅ":"ㄽ","ㄹㅌ":"ㄾ","ㄹㅍ":"ㄿ","ㄹㅎ":"ㅀ","ㅂㅅ":"ㅄ" }
const split = Object.fromEntries(Object.entries(ends).map(([keys, value]) => [value, [...keys]]))
export const keyboard = [initial, [..."ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅒㅔㅖ"]]

export function composeHangul(keys) {
  let text = "", lead = "", vowel = "", tail = ""
  const syllable = () => lead && vowel
    ? String.fromCharCode(0xac00 + (initial.indexOf(lead) * 21 + medial.indexOf(vowel)) * 28 + final.indexOf(tail))
    : lead + vowel
  const flush = () => { text += syllable(); lead = vowel = tail = "" }
  for (const key of keys) {
    if (medial.includes(key)) {
      if (tail) {
        const [keep, next] = split[tail] ?? ["", tail]
        tail = keep
        flush()
        lead = next
        vowel = key
      } else if (!vowel) vowel = key
      else if (vowels[vowel + key]) vowel = vowels[vowel + key]
      else { flush(); vowel = key }
    } else if (initial.includes(key)) {
      if (lead && vowel && !tail && final.includes(key)) tail = key
      else if (tail && ends[tail + key]) tail = ends[tail + key]
      else { flush(); lead = key }
    } else { flush(); text += key }
  }
  return text + syllable()
}

// Order of translations is Korean, English, Simplified Chinese, Japanese, Thai.
export const languages = ["ko", "en", "zh", "ja", "th"]

export function learningHelperEligible(profile) {
  return !!profile && languages.includes(profile.language) && profile.language !== "ko" &&
    profile.learning === "ko" && (profile.kind === "pilot" ||
      (profile.purpose === "learn" && ["learn", "both"].includes(profile.role)))
}

export function learningHelperVisible(profile, preference) {
  return learningHelperEligible(profile) && preference !== false
}
export const phrases = [
  ["hello", "greeting", "annyeonghaseyo", ["안녕하세요.", "Hello.", "你好。", "こんにちは。", "สวัสดี"]],
  ["meet", "greeting", "mannaseo bangawoyo", ["만나서 반가워요.", "Nice to meet you.", "很高兴认识你。", "お会いできてうれしいです。", "ยินดีที่ได้รู้จัก"]],
  ["thanks", "conversation", "gamsahamnida", ["감사합니다.", "Thank you.", "谢谢。", "ありがとうございます。", "ขอบคุณ"]],
  ["slowly", "conversation", "cheoncheonhi malhae juseyo", ["천천히 말해 주세요.", "Please speak slowly.", "请慢慢说。", "ゆっくり話してください。", "กรุณาพูดช้า ๆ"]],
  ["again", "conversation", "dasi malhae juseyo", ["다시 말해 주세요.", "Please say it again.", "请再说一遍。", "もう一度言ってください。", "กรุณาพูดอีกครั้ง"]],
  ["where", "travel", "yeok-i eodie isseoyo", ["역이 어디에 있어요?", "Where is the station?", "车站在哪里？", "駅はどこですか？", "สถานีอยู่ที่ไหน"]],
  ["price", "travel", "eolmayeyo", ["얼마예요?", "How much is it?", "多少钱？", "いくらですか？", "ราคาเท่าไหร่"]],
  ["help", "travel", "dowajuseyo", ["도와주세요.", "Please help me.", "请帮帮我。", "助けてください。", "กรุณาช่วยฉันด้วย"]],
]

const normalize = value => value.normalize("NFKC").trim().toLocaleLowerCase()
  .replace(/[.!?。！？]+$/u, "").replace(/\s+/gu, " ")

export function translatePhrase(value, from, to) {
  const source = languages.indexOf(from), target = languages.indexOf(to)
  if (typeof value !== "string" || source < 0 || target < 0 || !normalize(value)) return null
  const match = phrases.find(phrase => normalize(phrase[3][source]) === normalize(value))
  return match ? { id: match[0], text: match[3][target], korean: match[3][0], roman: match[2] } : null
}

export async function translateOnDevice(Translator, text, from, to) {
  if (!Translator?.availability || !Translator?.create || from === to ||
      !languages.includes(from) || !languages.includes(to) ||
      typeof text !== "string" || !text.trim() || text.length > 500) return null
  const tag = lang => lang === "zh" ? "zh-Hans" : lang
  const options = { sourceLanguage: tag(from), targetLanguage: tag(to) }
  let translator
  try {
    // Limit this to already installed models. No implicit download or hosted fallback.
    if (await Translator.availability(options) !== "available") return null
    translator = await Translator.create(options)
    const value = await translator.translate(text)
    return typeof value === "string" && value.trim() ? value : null
  } catch {
    return null
  } finally {
    translator?.destroy?.()
  }
}
