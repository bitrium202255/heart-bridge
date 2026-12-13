import { koreanPronunciationSource } from "./pronunciation.mjs"
import "./free-ui.mjs"
import { checkAnswer, composeHangul, missions, nextHint, rows, twoSetKey } from "./quest-core.mjs"

const copy = {
  ko:["기초 한글 읽기·쓰기","기본 자음","기본 모음","자음·모음 조합","받침과 단어","인사말 쓰기","두벌식 키보드","실생활 문장 쓰기","정답 입력","확인","정답 발음 듣기","힌트","정답입니다.","다시 써 보세요.","힌트를 모두 사용했습니다.","저장되지 않았습니다. 다시 시도해 주세요.","기기 한국어 음성을 사용할 수 없습니다.","영문 키로 두벌식 연습","Shift","공백","지우기","완료","들리는 자음을 쓰세요.","들리는 모음을 쓰세요.","두 키의 글자를 한 음절로 조합하세요.","뜻에 맞는 단어를 쓰세요.","상황에 맞는 인사를 쓰세요.","표시된 키를 눌러 음절을 쓰세요. 대문자는 Shift입니다.","뜻에 맞는 한국어 문장을 쓰세요.","첫 글자","두벌식 키","정답","문항"],
  en:["Basic Hangul reading & writing","Basic consonants","Basic vowels","Build syllables","Final consonants & words","Write greetings","Two-set keyboard","Write everyday sentences","Your answer","Check","Hear the answer","Hint","Correct.","Try again.","All hints used.","Progress could not be saved. Try again.","A Korean voice is unavailable on this device.","Practice two-set typing with Latin keys","Shift","Space","Backspace","Complete","Write the consonant you hear.","Write the vowel you hear.","Join these two keys into a syllable.","Write the word for this meaning.","Write the greeting for this situation.","Type the shown keys. Uppercase means Shift.","Write the Korean sentence for this meaning.","First character","Two-set keys","Answer","Mission"],
  zh:["基础韩文读写","基础辅音","基础元音","辅音与元音组合","收音与单词","书写问候语","韩语双组键盘","书写生活句子","输入答案","检查","听正确答案","提示","答对了。","请再试一次。","提示已用完。","进度未保存，请重试。","此设备没有可用的韩语语音。","用英文字母键练习韩语输入","Shift","空格","退格","完成","写出听到的辅音。","写出听到的元音。","把两个键的字母组成一个音节。","根据意思写出单词。","根据情景写出问候语。","按显示的键输入。大写表示 Shift。","根据意思写出韩语句子。","第一个字","双组按键","答案","题目"],
  ja:["ハングルの基礎読み書き","基本子音","基本母音","子音と母音の組み合わせ","パッチムと単語","あいさつを書く","二ボル式キーボード","日常文を書く","答えを入力","確認","正解の発音を聞く","ヒント","正解です。","もう一度書いてみましょう。","ヒントをすべて使いました。","進捗を保存できませんでした。再試行してください。","端末の韓国語音声を利用できません。","英字キーで二ボル式を練習","Shift","スペース","削除","完了","聞こえた子音を書きましょう。","聞こえた母音を書きましょう。","二つのキーで音節を組み立てましょう。","意味に合う単語を書きましょう。","場面に合ったあいさつを書きましょう。","表示されたキーを押します。大文字は Shift です。","意味に合う韓国語の文を書きましょう。","最初の文字","二ボル式キー","正解","問題"],
  th:["อ่านและเขียนฮันกึลพื้นฐาน","พยัญชนะพื้นฐาน","สระพื้นฐาน","ประกอบพยางค์","ตัวสะกดและคำศัพท์","เขียนคำทักทาย","แป้นพิมพ์เกาหลีสองชุด","เขียนประโยคในชีวิตประจำวัน","พิมพ์คำตอบ","ตรวจคำตอบ","ฟังคำตอบ","คำใบ้","ถูกต้อง","ลองเขียนอีกครั้ง","ใช้คำใบ้ครบแล้ว","บันทึกความคืบหน้าไม่ได้ กรุณาลองใหม่","อุปกรณ์นี้ไม่มีเสียงภาษาเกาหลี","ฝึกพิมพ์ด้วยปุ่มอักษรละติน","Shift","เว้นวรรค","ลบ","เสร็จแล้ว","เขียนพยัญชนะที่ได้ยิน","เขียนสระที่ได้ยิน","นำอักษรสองตัวมาประกอบเป็นพยางค์","เขียนคำตามความหมาย","เขียนคำทักทายให้ตรงกับสถานการณ์","กดปุ่มตามที่แสดง ตัวใหญ่หมายถึง Shift","เขียนประโยคภาษาเกาหลีตามความหมาย","อักษรตัวแรก","ปุ่มสองชุด","คำตอบ","ภารกิจ"],
}
const localeOrder = ["ko", "en", "zh", "ja", "th"]
const practiceCopy = {
  ko:["한글 쓰기·읽기·듣기 연습","쓰기","읽기","듣기","연습 시작","연습 닫기","기초 미션","자유 연습으로 돌아가기"],
  en:["Hangul writing, reading & listening","Write","Read","Listen","Start practice","Close practice","Basics","Back to free practice"],
  zh:["韩文写读听练习","写","读","听","开始练习","关闭练习","基础练习","返回自由练习"],
  ja:["ハングルの書く・読む・聞く練習","書く","読む","聞く","練習を始める","練習を閉じる","基礎練習","自由練習に戻る"],
  th:["ฝึกเขียน อ่าน และฟังฮันกึล","เขียน","อ่าน","ฟัง","เริ่มฝึก","ปิดการฝึก","บทเรียนพื้นฐาน","กลับไปฝึกอิสระ"]
}
function mountPracticeGateway(anchor) {
  const free = document.getElementById("hb-quest-free")
  const basic = document.getElementById("hb-quest-literacy")
  if (!free || !basic || document.getElementById("hb-quest-practice")) return
  const make = (tag, className) => Object.assign(document.createElement(tag), {className})
  const section = make("section", "hb-practice-card")
  section.id = "hb-quest-practice"
  section.dataset.hb788View = "quest"
  const heading = make("h2", "hb-practice-title")
  heading.id = "hb-practice-title"
  section.setAttribute("aria-labelledby", heading.id)
  const landing = make("div", "hb-practice-landing")
  const skills = make("ul", "hb-practice-skills")
  const icons = ["⌨", "📖", "♫"]
  const captions = icons.map(icon => {
    const item=make("li",""), symbol=make("span",""), caption=make("span","")
    symbol.textContent=icon
    symbol.setAttribute("aria-hidden","true")
    item.append(symbol,caption)
    skills.append(item)
    return caption
  })
  const start = make("button", "hb-practice-primary")
  start.type = "button"
  start.setAttribute("aria-controls","hb-practice-body")
  start.setAttribute("aria-expanded","false")
  landing.append(skills,start)
  const body = make("dialog","hb-practice-body")
  body.id="hb-practice-body"
  body.hidden=true
  const close=make("button","hb-practice-close"), switchMode=make("button","hb-practice-switch")
  close.type=switchMode.type="button"
  const alternatives=make("div","hb-practice-alternatives")
  alternatives.append(switchMode)
  delete free.dataset.hb788View
  delete basic.dataset.hb788View
  const innerTitle=make("h2","hb-practice-title")
  innerTitle.id="hb-practice-screen-title"
  body.setAttribute("aria-labelledby",innerTitle.id)
  body.append(close,innerTitle,free,basic,alternatives)
  section.append(heading,landing,body)
  anchor.before(section)
  let working=false,showBasics=false
  function draw() {
    const copy=practiceCopy[document.documentElement.lang]||practiceCopy.en
    heading.textContent=innerTitle.textContent=copy[0]
    captions.forEach((node,i)=>node.textContent=copy[i+1])
    start.textContent=copy[4]+" →"
    close.textContent=copy[5]
    switchMode.textContent=copy[showBasics?7:6]
    landing.hidden=working
    body.hidden=!working
    start.setAttribute("aria-expanded",String(working))
    free.open=working&&!showBasics
    basic.open=working&&showBasics
    free.hidden=!free.open
    basic.hidden=!basic.open
  }
  start.onclick=()=>{working=true;showBasics=false;draw();body.showModal();close.focus({preventScroll:true})}
  close.onclick=()=>{working=false;body.close();draw();start.focus({preventScroll:true})}
  body.addEventListener("cancel",event=>{event.preventDefault();close.click()})
  switchMode.onclick=()=>{showBasics=!showBasics;draw();(showBasics?basic.querySelector("select"):free.querySelector("textarea"))?.focus()}
  new MutationObserver(changes=>{
    if(working&&changes.some(change=>change.attributeName==="data-hb788")&&document.documentElement.dataset.hb788!=="quest"){working=false;body.close()}
    draw()
  }).observe(document.documentElement,{attributes:true,attributeFilter:["lang","data-hb788"]})
  draw()
}

const anchor = document.getElementById("home")
if (anchor) { mount(anchor); mountPracticeGateway(anchor) }

function mount(anchor) {
  const el = (tag, text) => Object.assign(document.createElement(tag), text === undefined ? {} : { textContent:text })
  const button = (text, fn) => {
    const node = el("button", text); node.type = "button"; node.addEventListener("click", fn); return node
  }
  const details = el("details")
  details.id = "hb-quest-literacy"
  details.dataset.hb788View = "quest"
  const summary = el("summary")
  const progress = el("p")
  const unit = el("select")
  const lesson = el("select")
  const prompt = el("p")
  const answer = el("input")
  answer.maxLength = 80
  answer.lang = "ko"
  answer.autocomplete = "off"
  answer.spellcheck = false
  const training = el("input")
  training.type = "checkbox"
  const trainLabel = el("label")
  const trainText = el("span")
  trainLabel.append(training, trainText)
  const hintStatus = el("p")
  const status = el("p")
  for (const node of [hintStatus, status]) node.setAttribute("role", "status")
  const keyboard = el("div")
  keyboard.className = "hq-literacy-keys"
  const toolbar = el("div")
  toolbar.className = "hq-literacy-toolbar"
  let active = missions[0], shift = false, buffer, playing, busy = false
  let listenId = 0, stopVoiceWait, pronunciationFailed = false
  let storage
  try { storage = window.localStorage } catch {}
  const labels = () => copy[document.documentElement.lang] || copy.en
  const option = (value, text) => Object.assign(el("option", text), { value })
  const countHints = id => {
    try { return Number(storage?.getItem("hb-quest-literacy-hints-v1:" + id) ?? 0) } catch { return 0 }
  }

  function applyKey(key, backspace = false) {
    const start = answer.selectionStart, end = answer.selectionEnd
    const old = buffer
    if (backspace && !old) {
      if (start !== end) answer.setRangeText("", start, end, "end")
      else if (start > 0) answer.setRangeText("", start - 1, start, "end")
      return
    }
    const origin = old?.start ?? start
    const keys = backspace ? old.keys.slice(0, -1) : (old?.keys ?? "") + key
    const text = composeHangul(keys)
    if (answer.value.length - ((old?.end ?? end) - origin) + text.length > answer.maxLength) return
    answer.setRangeText(text, origin, old?.end ?? end, "end")
    buffer = keys && key !== " " ? { keys, start:origin, end:origin + text.length } : null
  }
  answer.addEventListener("input", () => { buffer = null })
  answer.addEventListener("pointerdown", () => { buffer = null })
  answer.addEventListener("keydown", event => {
    if (event.isComposing || !training.checked || event.altKey || event.ctrlKey || event.metaKey) {
      buffer = null
      return
    }
    const letter = twoSetKey(event.code, event.shiftKey)
    if (letter || event.code === "Space" || event.key === "Backspace") {
      event.preventDefault()
      applyKey(letter || " ", event.key === "Backspace")
    } else buffer = null
  })
  training.addEventListener("change", () => { buffer = null })

  async function verify() {
    if (busy) return
    pronunciationFailed = false
    const mission = active
    const submitted = answer.value
    if (!checkAnswer(mission, submitted)) { status.textContent = labels()[13]; return }
    busy = true
    try {
      const award = () => window.hbPoints?.literacyCorrect(mission.id, submitted)
      const result = navigator.locks?.request
        ? await navigator.locks.request("hb-quest-literacy-points", award) : award()
      if (mission === active) status.textContent = !result?.ok ? labels()[15]
        : labels()[12] + (result.points ? " +" + result.points + "P" : "")
      drawProgress()
    } catch { status.textContent = labels()[15] }
    finally { busy = false }
  }

  function stopListening() {
    ++listenId
    stopVoiceWait?.()
    playing?.pause()
    window.speechSynthesis?.cancel()
  }

  function listen() {
    stopListening()
    pronunciationFailed = false
    status.textContent = ""
    const id = listenId
    const text = active.audio || active.answer
    const synth = window.speechSynthesis
    const error = () => {
      if (id !== listenId) return
      pronunciationFailed = true
      status.textContent = labels()[16]
    }
    function speak() {
      if (id !== listenId) return
      if (!synth || typeof SpeechSynthesisUtterance !== "function") { error(); return }
      const koreanVoice = () => {
        const voices = synth.getVoices().filter(voice => /^ko(?:[_-]|$)/i.test(voice.lang))
        return voices.find(voice => voice.localService) ?? voices[0]
      }
      function playVoice(voice) {
        if (id !== listenId) return
        if (!voice) { error(); return }
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.voice = voice
        utterance.lang = voice.lang.replace("_","-")
        utterance.onerror = error
        try { synth.speak(utterance); synth.resume() } catch { error() }
      }
      const voice = koreanVoice()
      if (voice || synth.getVoices().length || !synth.addEventListener) { playVoice(voice); return }
      const ready = () => {
        const available = koreanVoice()
        if (!available) return
        stopVoiceWait?.()
        playVoice(available)
      }
      const timer = setTimeout(() => {
        stopVoiceWait?.()
        playVoice(koreanVoice())
      }, 1200)
      stopVoiceWait = () => {
        clearTimeout(timer)
        synth.removeEventListener("voiceschanged", ready)
        stopVoiceWait = undefined
      }
      synth.addEventListener("voiceschanged", ready)
      ready()
    }

    const existing = koreanPronunciationSource(text)
    if (existing) {
      playing = new Audio(existing)
      playing.play().catch(speak)
    } else speak()
  }
  function showHint() {
    try {
      const n = nextHint(storage, active.id)
      const t = labels()
      if (!n) { hintStatus.textContent = t[14]; return }
      hintStatus.textContent = n === 1 ? t[29] + " · " + active.answer[0]
        : n === 2 ? t[30] + " · " + active.keys : t[31] + " · " + active.answer
      hint.textContent = t[11] + " (" + n + "/3)"
      hint.disabled = n === 3
    } catch { hintStatus.textContent = labels()[15] }
  }
  const check = button("", verify)
  const hear = button("", listen)
  const hint = button("", showHint)
  toolbar.append(check, hear, hint)
  answer.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.isComposing) { event.preventDefault(); void verify() }
  })

  function drawProgress() {
    const done = window.hbPoints?.literacyProgress?.() ?? []
    const inUnit = missions.filter(m => m.unit === active.unit)
    const completed = inUnit.filter(m => done.includes(m.id)).length
    progress.textContent = labels()[21] + " " + done.length + "/" + missions.length +
      " · " + labels()[active.unit + 1] + " " + completed + "/" + inUnit.length
    for (const [i, option] of [...lesson.options].entries()) {
      option.textContent = labels()[32] + " " + (i + 1) + (done.includes(option.value) ? " ✓" : "")
    }
  }
  function drawKeyboard() {
    const t = labels()
    keyboard.replaceChildren()
    for (const row of rows) {
      const line = el("div")
      for (const code of row) {
        const letter = twoSetKey(code, shift)
        const key = button(letter, () => {
          applyKey(letter)
          if (shift) { shift = false; drawKeyboard() }
        })
        key.append(el("small", code.slice(3)))
        key.setAttribute("aria-label", letter + " " + code.slice(3))
        line.append(key)
      }
      keyboard.append(line)
    }
    const actions = el("div")
    const shiftButton = button(t[18], () => { shift = !shift; drawKeyboard() })
    shiftButton.setAttribute("aria-pressed", String(shift))
    actions.append(shiftButton, button(t[19], () => applyKey(" ")), button(t[20], () => applyKey("", true)))
    keyboard.append(actions)
  }
  function draw() {
    const t = labels(), locale = localeOrder.indexOf(document.documentElement.lang)
    summary.textContent = t[0]
    if (pronunciationFailed) status.textContent = t[16]
    unit.setAttribute("aria-label", t[0])
    lesson.setAttribute("aria-label", t[32])
    unit.replaceChildren(...Array.from({ length:7 }, (_, i) => option(i, t[i + 1])))
    unit.value = active.unit
    lesson.replaceChildren(...missions.filter(m => m.unit === active.unit)
      .map((m, i) => option(m.id, t[32] + " " + (i + 1))))
    lesson.value = active.id
    let cue = active.topic?.[locale < 0 ? 1 : locale]
    if (active.unit === 2) cue = [...active.keys].map(k => twoSetKey("Key" + k.toUpperCase())).join(" + ")
    if (active.unit === 5) cue = active.keys
    if (active.unit <= 1) cue = "♪ " + active.audio
    prompt.textContent = t[22 + active.unit] + (cue ? " · " + cue : "")
    answer.placeholder = t[8]
    answer.setAttribute("aria-label", t[8])
    check.textContent = t[9]; hear.textContent = t[10]
    const used = countHints(active.id)
    hint.textContent = t[11] + " (" + used + "/3)"
    hint.disabled = used >= 3
    trainText.textContent = " " + t[17]
    drawProgress()
    drawKeyboard()
  }
  function select(mission) {
    if (!mission) return
    stopListening()
    pronunciationFailed = false
    active = mission
    buffer = null
    shift = false
    answer.value = ""
    status.textContent = hintStatus.textContent = ""
    draw()
  }
  unit.onchange = () => select(missions.find(m => m.unit === Number(unit.value)))
  lesson.onchange = () => select(missions.find(m => m.id === lesson.value))
  details.addEventListener("toggle", () => {
    if (details.open) draw()
    else stopListening()
  })
  new MutationObserver(draw).observe(document.documentElement, { attributes:true, attributeFilter:["lang"] })
  details.append(summary, progress, unit, lesson, prompt, answer, toolbar, status, hintStatus, trainLabel, keyboard)
  anchor.before(details)
  draw()
}
