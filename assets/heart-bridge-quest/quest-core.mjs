import { composeHangul } from "../../assets/heart-bridge-messenger/messenger-core.mjs"

export const rows = [
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL"],
  ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM"],
]
const plain = [..."ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔㅁㄴㅇㄹㅎㅗㅓㅏㅣㅋㅌㅊㅍㅠㅜㅡ"]
const keyMap = Object.fromEntries(rows.flat().map((key, i) => [key, plain[i]]))
const shifted = { KeyQ: "ㅃ", KeyW: "ㅉ", KeyE: "ㄸ", KeyR: "ㄲ", KeyT: "ㅆ", KeyO: "ㅒ", KeyP: "ㅖ" }
export const twoSetKey = (code, shift = false) => (shift && shifted[code]) || keyMap[code] || ""
export { composeHangul }

// Stable IDs are written to the existing device point ledger.
export const missions = [
  { id:"c-g", unit:0, answer:"ㄱ", audio:"기역", keys:"r" },
  { id:"c-n", unit:0, answer:"ㄴ", audio:"니은", keys:"s" },
  { id:"c-d", unit:0, answer:"ㄷ", audio:"디귿", keys:"e" },
  { id:"c-r", unit:0, answer:"ㄹ", audio:"리을", keys:"f" },
  { id:"c-m", unit:0, answer:"ㅁ", audio:"미음", keys:"a" },
  { id:"c-b", unit:0, answer:"ㅂ", audio:"비읍", keys:"q" },
  { id:"c-s", unit:0, answer:"ㅅ", audio:"시옷", keys:"t" },
  { id:"c-ng", unit:0, answer:"ㅇ", audio:"이응", keys:"d" },
  { id:"c-j", unit:0, answer:"ㅈ", audio:"지읒", keys:"w" },
  { id:"c-ch", unit:0, answer:"ㅊ", audio:"치읓", keys:"c" },
  { id:"c-k", unit:0, answer:"ㅋ", audio:"키읔", keys:"z" },
  { id:"c-t", unit:0, answer:"ㅌ", audio:"티읕", keys:"x" },
  { id:"c-p", unit:0, answer:"ㅍ", audio:"피읖", keys:"v" },
  { id:"c-h", unit:0, answer:"ㅎ", audio:"히읗", keys:"g" },
  { id:"v-a", unit:1, answer:"ㅏ", audio:"아", keys:"k" },
  { id:"v-ya", unit:1, answer:"ㅑ", audio:"야", keys:"i" },
  { id:"v-eo", unit:1, answer:"ㅓ", audio:"어", keys:"j" },
  { id:"v-yeo", unit:1, answer:"ㅕ", audio:"여", keys:"u" },
  { id:"v-o", unit:1, answer:"ㅗ", audio:"오", keys:"h" },
  { id:"v-yo", unit:1, answer:"ㅛ", audio:"요", keys:"y" },
  { id:"v-u", unit:1, answer:"ㅜ", audio:"우", keys:"n" },
  { id:"v-yu", unit:1, answer:"ㅠ", audio:"유", keys:"b" },
  { id:"v-eu", unit:1, answer:"ㅡ", audio:"으", keys:"m" },
  { id:"v-i", unit:1, answer:"ㅣ", audio:"이", keys:"l" },
  { id:"s-ga", unit:2, answer:"가", keys:"rk" },
  { id:"s-neo", unit:2, answer:"너", keys:"sj" },
  { id:"s-mo", unit:2, answer:"모", keys:"ah" },
  { id:"w-mun", unit:3, answer:"문", keys:"ans", topic:["문","door","门","ドア","ประตู"] },
  { id:"w-bap", unit:3, answer:"밥", keys:"qkq", topic:["밥","rice or a meal","米饭","ご飯","ข้าว"] },
  { id:"w-hangul", unit:3, answer:"한글", keys:"gksrmf", topic:["한글","the Korean alphabet","韩文字母","ハングル","อักษรฮันกึล"] },
  { id:"g-hello", unit:4, answer:"안녕하세요.", keys:"dkssudgktpdy.", topic:["안녕하세요","Hello","你好","こんにちは","สวัสดี"] },
  { id:"g-thanks", unit:4, answer:"감사합니다.", keys:"rkatkgkqslek.", topic:["감사합니다","Thank you","谢谢","ありがとうございます","ขอบคุณ"] },
  { id:"g-meet", unit:4, answer:"반가워요.", keys:"qksrkdnjdy.", topic:["반가워요","Nice to meet you","很高兴认识你","会えてうれしいです","ยินดีที่ได้รู้จัก"] },
  { id:"k-kka", unit:5, answer:"까", keys:"Rk" },
  { id:"k-ssae", unit:5, answer:"쌔", keys:"To" },
  { id:"k-wa", unit:5, answer:"와", keys:"dhk" },
  { id:"p-water", unit:6, answer:"물 주세요.", keys:"anf wntpdy.", topic:["물을 부탁하기","Water, please","请给我水","お水をください","ขอน้ำหน่อย"] },
  { id:"p-price", unit:6, answer:"얼마예요?", keys:"djfakdPdy?", topic:["가격 묻기","How much is it?","多少钱？","いくらですか？","ราคาเท่าไหร่"] },
  { id:"p-help", unit:6, answer:"도와주세요.", keys:"ehdhkwntpdy.", topic:["도움 요청","Please help me","请帮帮我","助けてください","กรุณาช่วยฉันด้วย"] },
]

const normalize = input => input.normalize("NFC").trim().replace(/\s+/gu, " ")
  .replace(/[.!?。！？]$/u, "")
export function checkAnswer(mission, input) {
  return typeof input === "string" && normalize(input) === normalize(mission.answer)
}

export function practiceKeys(keys) {
  return composeHangul([...keys].map(key => /^[a-z]$/i.test(key)
    ? twoSetKey("Key" + key.toUpperCase(), key === key.toUpperCase()) : key).join(""))
}

export function nextHint(storage, id) {
  if (!missions.some(m => m.id === id)) return null
  const key = "hb-quest-literacy-hints-v1:" + id
  const previous = Number(storage.getItem(key) ?? 0)
  if (!Number.isInteger(previous) || previous < 0 || previous >= 3) return null
  storage.setItem(key, String(previous + 1))
  return previous + 1
}
