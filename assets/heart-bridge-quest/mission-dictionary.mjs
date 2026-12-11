import { lessonTopics, lessonSentences } from "./lesson-dictionary-data.mjs"

const locales = ["ko", "en", "zh", "ja", "th"]
const clean = value => value.normalize("NFKC").trim().toLowerCase().replace(/\s+/gu," ")
  .replace(/[.!?。！？]+$/u,"").trim()

// Standalone glosses are explicitly paired with a word present in the missions.
// Never infer a word's meaning from the longer sentence in which it appears.
const glossary = [
  ["여권","passport","护照","パスポート","หนังสือเดินทาง"],
  ["교통카드","transit card","交通卡","交通カード","บัตรโดยสาร"],
  ["수하물","baggage","行李","手荷物","สัมภาระ"],
  ["지갑","wallet","钱包","財布","กระเป๋าสตางค์"],
  ["휴대폰","mobile phone","手机","携帯電話","โทรศัพท์มือถือ"],
  ["약국","pharmacy","药店","薬局","ร้านขายยา"],
  ["병원","hospital","医院","病院","โรงพยาบาล"],
  ["신용카드","credit card","信用卡","クレジットカード","บัตรเครดิต"],
  ["화장실","restroom","洗手间","トイレ","ห้องน้ำ"],
  ["버스","bus","公交车","バス","รถบัส"],
  ["물","water","水","水","น้ำ"],
  ["지하철역","subway station","地铁站","地下鉄の駅","สถานีรถไฟใต้ดิน"],
]
const indexes = new Map(locales.slice(1).map(locale => [locale,new Map()]))
for (const row of [...lessonTopics,...lessonSentences,...glossary]) {
  const korean = row[0]
  for (const [index,locale] of locales.entries()) {
    const map = indexes.get(locale)
    if (!map || typeof row[index]!=="string") continue
    const key = clean(row[index])
    if (!key) continue
    // An ambiguous normalized input has no offline answer.
    if (!map.has(key)) map.set(key,korean)
    else if (clean(map.get(key) ?? "") !== clean(korean)) map.set(key,null)
  }
}
export function findLessonTranslation(text, locale) {
  if (typeof text!=="string" || text.length>500) return null
  return indexes.get(locale)?.get(clean(text)) ?? null
}
