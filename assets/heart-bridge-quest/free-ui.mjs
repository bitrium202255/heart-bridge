import { searchKoreanDictionary } from "./krdict-search.mjs"
import { koreanPronunciationSource, pronunciationKey } from "./pronunciation.mjs"
import { createPronunciationPlayer } from "./pronunciation-pack.mjs"
import { composeHangul, rows, twoSetKey } from "./quest-core.mjs"
import { findPracticeDictionaryTarget, koreanTarget, nextPracticeKey, normalizePractice, resolvePracticeTarget, typingUnits } from "./free-core.mjs"

const labels = {
  ko:["자유 한글 입력 연습","원문 언어","연습할 단어나 문장을 입력하세요","한국어로 번역","한국어 연습 문장","발음 듣기","키보드 힌트","영문 키로 두벌식 입력","직접 입력해 보세요","정답 확인","정답입니다! 잘했어요 🎉","목표와 다른 부분을 다시 입력해 보세요.","다음 키","공백","지우기","한국어 음성을 사용할 수 없습니다.","이 문장을 번역할 수 없습니다. 한국어 목표 문장을 직접 입력하면 연습할 수 있습니다.","기기 번역","표현 사전 번역","입력한 한국어 원문","한국어 목표 직접 입력","직접 입력한 한국어","연습 시작","번역 중…","연습할 문장을 먼저 입력해 주세요.","한국어가 포함된 문장을 입력해 주세요."],
  en:["Free Hangul typing practice","Source language","Enter a word or sentence","Translate into Korean","Korean practice text","Hear pronunciation","Keyboard hints","Use Latin keys for two-set typing","Type it yourself","Check answer","Correct! Well done 🎉","Try typing the differing part again.","Next key","Space","Backspace","A Korean voice is unavailable.","This text could not be translated. You can enter a Korean target to practice.","On-device translation","Phrasebook translation","Original Korean text","Enter a Korean target","Your Korean target","Start practice","Translating…","Enter a word or sentence first.","Enter text that includes Hangul."],
  zh:["韩语自由打字练习","源语言","输入单词或句子","翻译成韩语","韩语练习文本","听发音","键盘提示","使用字母键练习韩语键盘","请亲自输入","检查答案","正确！做得好 🎉","请重新输入不一致的部分。","下一个键","空格","退格","无法使用韩语语音。","无法翻译此文本。你可以直接输入韩语练习文本。","设备端翻译","常用语词表翻译","韩语原文","直接输入韩语练习文本","你输入的韩语","开始练习","正在翻译…","请先输入单词或句子。","请输入包含韩文字母的文本。"],
  ja:["ハングル自由入力練習","元の言語","単語や文を入力","韓国語に翻訳","練習する韓国語","発音を聞く","キーボードヒント","英字キーで二ボル式入力","自分で入力する","答えを確認","正解です！ よくできました 🎉","異なる部分を入力し直してください。","次のキー","スペース","削除","韓国語音声を利用できません。","翻訳できませんでした。練習する韓国語を直接入力できます。","端末内翻訳","フレーズ集の翻訳","入力した韓国語原文","練習する韓国語を直接入力","自分で入力した韓国語","練習を始める","翻訳中…","まず単語か文を入力してください。","ハングルを含む文を入力してください。"],
  th:["ฝึกพิมพ์ฮันกึลอิสระ","ภาษาต้นฉบับ","พิมพ์คำหรือประโยค","แปลเป็นภาษาเกาหลี","ข้อความภาษาเกาหลีสำหรับฝึก","ฟังการออกเสียง","คำใบ้แป้นพิมพ์","ใช้ปุ่มอักษรละตินฝึกแป้นเกาหลี","พิมพ์ด้วยตนเอง","ตรวจคำตอบ","ถูกต้อง เก่งมาก 🎉","ลองพิมพ์ส่วนที่ไม่ตรงอีกครั้ง","ปุ่มถัดไป","เว้นวรรค","ลบ","ไม่มีเสียงภาษาเกาหลีให้ใช้","ไม่สามารถแปลข้อความนี้ได้ คุณสามารถพิมพ์ข้อความภาษาเกาหลีเพื่อฝึกได้","แปลบนอุปกรณ์","แปลจากคลังวลี","ต้นฉบับภาษาเกาหลี","ใส่ข้อความภาษาเกาหลี","ข้อความภาษาเกาหลีที่คุณใส่","เริ่มฝึก","กำลังแปล…","พิมพ์คำหรือประโยคก่อน","พิมพ์ข้อความที่มีอักษรฮันกึล"],
}
const names = {en:"English",zh:"简体中文",ja:"日本語",th:"ภาษาไทย"}
const settingsCopy = {ko:"입력 설정",en:"Typing options",zh:"输入设置",ja:"入力設定",th:"การตั้งค่าการพิมพ์"}
const lessonSource = {ko:"실생활 미션 사전",en:"Quest dictionary",zh:"生活任务词典",ja:"実生活ミッション辞書",th:"พจนานุกรมภารกิจในชีวิตจริง"}
const dictionaryLabels = {
  ko:["번역·단어 검색","검색 중…","검색 결과가 없습니다.","사전을 불러오지 못했습니다. 다시 시도해 주세요.","한국어를 선택해 따라 쓰세요.","국립국어원 한국어기초사전 · 번역 표제어 검색 색인"],
  en:["Translate or search words","Searching…","No words found.","Could not load the dictionary. Try again.","Choose a Korean word to practise.","National Institute of Korean Language · Korean Basic Dictionary reverse index"],
  zh:["翻译或搜索单词","搜索中…","未找到单词。","无法加载词典，请重试。","请选择韩语词条进行跟写。","韩国国立国语院《韩国语基础词典》反向索引"],
  ja:["翻訳・単語検索","検索中…","単語が見つかりません。","辞書を読み込めませんでした。もう一度お試しください。","練習する韓国語を選んでください。","韓国国立国語院『韓国語基礎辞典』逆引き索引"],
  th:["แปลหรือค้นหาคำศัพท์","กำลังค้นหา…","ไม่พบคำศัพท์","โหลดพจนานุกรมไม่ได้ โปรดลองอีกครั้ง","เลือกคำภาษาเกาหลีเพื่อฝึกพิมพ์","สถาบันภาษาเกาหลีแห่งชาติ · ดัชนีค้นย้อนพจนานุกรมภาษาเกาหลีพื้นฐาน"],
}
const anchor = document.getElementById("home")
if (anchor) mount(anchor)

function mount(anchor) {
  const make = (name, text) => Object.assign(document.createElement(name), text === undefined ? {} : {textContent:text})
  const lang = () => Object.hasOwn(labels, document.documentElement.lang) ? document.documentElement.lang : "en"
  const t = index => labels[lang()][index]
  const click = (fn) => { const b=make("button"); b.type="button"; b.onclick=fn; return b }
  const dict = index => dictionaryLabels[lang()][index]
  const live = () => { const p=make("p"); p.setAttribute("role","status"); return p }
  const panel = make("details")
  panel.id = "hb-quest-free"
  panel.dataset.hb788View = "quest"
  const summary = make("summary"), picker = make("select"), source = make("textarea")
  for (const [value, name] of Object.entries(names)) picker.append(Object.assign(make("option",name),{value}))
  const defaultInputLanguage = () => Object.hasOwn(names,lang()) ? lang() : "en"
  picker.value = defaultInputLanguage()
  source.maxLength = 500
  source.rows = 2
  const notice = live(), reference = make("p"), targetText = make("strong")
  targetText.lang = "ko"
  const training = make("section")
  training.hidden = true
  const answer = make("textarea")
  answer.lang = "ko"
  answer.rows = 2
  answer.maxLength = 500
  answer.spellcheck = false
  const hint = make("input"), physical = make("input")
  hint.type = physical.type = "checkbox"
  hint.checked = true
  const hintLabel = make("label"), physicalLabel = make("label"), hintText = make("span"), physicalText = make("span")
  hintLabel.append(hint, hintText)
  physicalLabel.append(physical, physicalText)
  const keyboard = make("div"), result = live(), next = live()
  keyboard.className="hb-free-keys"
  let resolved = null, raw = [], shifted = false, resultIndex, statusIndex, generation = 0
  const audio = createPronunciationPlayer()
  const statusText = index => index==="lesson" ? lessonSource[lang()] : index===undefined ? "" : t(index)
  function status(index) {statusIndex=index;notice.textContent=statusText(index)}
  function message(index) {
    resultIndex=index
    result.textContent=index===undefined?"":t(index)
    result.classList.remove("hb-free-celebrate")
    if(index===10){void result.offsetWidth;result.classList.add("hb-free-celebrate")}
  }
  function clear() {
    generation++
    translate.disabled=false
    resolved=null;raw=[];answer.value="";shifted=false;training.hidden=true;message()
    audio.stop()
  }
  function begin(value) {
    clear()
    resolved=value
    training.hidden=false
    targetText.textContent=value.target
    status(({original:19,phrase:18,device:17,manual:21,lesson:"lesson"})[value.kind])
    draw()
    answer.focus()
  }
  const dictionaryResults = make("section"), dictionaryNotice = live(), dictionaryChoices = make("ul")
  dictionaryResults.className = "hb-krdict-results"
  dictionaryResults.hidden = true
  const credit = Object.assign(make("a"), { href:"https://krdict.korean.go.kr/", target:"_blank", rel:"noopener noreferrer" })
  const license = Object.assign(make("a","CC BY-SA 2.0 KR"), { href:"https://creativecommons.org/licenses/by-sa/2.0/kr/", target:"_blank", rel:"noopener noreferrer" })
  const attribution = make("small")
  attribution.append(credit, " · ", license)
  dictionaryResults.append(dictionaryNotice, dictionaryChoices, attribution)
  let dictionaryState
  const translate = click(async () => {
    clear()
    status()
    manual.hidden = true
    dictionaryChoices.replaceChildren()
    dictionaryResults.hidden = true
    const input = source.value
    if (!input.trim()) { status(24); return }
    translate.disabled = true
    status(23)
    const id = generation
    const language = picker.value
    const own = findPracticeDictionaryTarget(input, language)
    let hits
    try { hits = await searchKoreanDictionary(input, language) } catch {}
    if (id !== generation) return

    const candidates = new Map()
    if (own) candidates.set(own.target, { ...own, label:input.trim() })
    const exact = (hits ?? []).filter(hit => hit.exact)
    const relevant = own || exact.length ? exact : (hits ?? [])
    for (const hit of relevant) {
      const target = koreanTarget(hit.target)
      if (!target) continue
      const candidate = candidates.get(target)
      candidates.set(target, candidate ? { ...candidate, dictionary:true, sourceId:hit.sourceId } : {
        target, label:hit.label, kind:"dictionary", dictionary:true, sourceId:hit.sourceId,
      })
    }

    translate.disabled = false
    if (candidates.size === 1) {
      const value = candidates.values().next().value
      dictionaryResults.hidden = !value.dictionary
      dictionaryState = undefined
      dictionaryNotice.textContent = ""
      begin(value)
      return
    }
    if (candidates.size > 1) {
      status()
      dictionaryResults.hidden = false
      dictionaryState = 4
      dictionaryNotice.textContent = dict(dictionaryState)
      for (const value of candidates.values()) {
        const item = make("li")
        const word = Object.assign(make("strong",value.target), { lang:"ko" })
        const alternate = Object.assign(make("span",value.label), { lang:language })
        const select = click(() => begin(value))
        select.append(word, " · ", alternate)
        item.append(select)
        dictionaryChoices.append(item)
      }
      return
    }

    translate.disabled = true
    let value
    try { value = await resolvePracticeTarget(input, language, window.Translator) } catch {}
    if (id !== generation) return
    translate.disabled = false
    if (value) begin(value)
    else {
      manual.hidden = false
      status(16)
      dictionaryResults.hidden = !!hits
      dictionaryState = hits ? undefined : 3
      dictionaryNotice.textContent = dictionaryState === undefined ? "" : dict(dictionaryState)
    }
  })
  source.oninput=picker.onchange=()=>{clear();status();dictionaryResults.hidden=true;manual.hidden=true;manual.open=false}
  const manual = make("details"), manualSummary=make("summary"), manualText=make("textarea")
  manual.hidden=true;manualText.maxLength=500;manualText.lang="ko";manualText.rows=2
  const manualStart=click(()=>{
    const target=koreanTarget(manualText.value)
    if(target)begin({target,kind:"manual"})
    else {clear();status(25)}
  })
  manual.append(manualSummary,manualText,manualStart)
  function speak() {
    if(!resolved)return
    const target=resolved.target
    const synth=window.speechSynthesis
    const voice=synth?.getVoices().find(v=>v.localService&&/^ko(?:-|$)/i.test(v.lang))
    const local=()=>{
      if(resolved?.target!==target)return
      if(!voice||typeof SpeechSynthesisUtterance!=="function"){message(15);return}
      const utterance=new SpeechSynthesisUtterance(target)
      utterance.voice=voice;utterance.lang=voice.lang
      utterance.onerror=()=>message(15)
      synth.cancel();synth.speak(utterance)
    }
    synth?.cancel()
    void audio.play(pronunciationKey(target), koreanPronunciationSource(target), local, resolved.sourceId)
  }
  const hear=click(speak), check=click(()=>{
    if(!resolved)return
    message(normalizePractice(answer.value)===normalizePractice(resolved.target)?10:11)
  })
  function type(value){
    if(raw.length>=1500&&value!==null)return
    const updated=value===null?raw.slice(0,-1):[...raw,value]
    const composed=composeHangul(updated.join(""))
    if(composed.length>answer.maxLength)return
    raw=updated;answer.value=composed;message();drawKeys()
  }
  answer.oninput=e=>{raw=typingUnits(answer.value);message();if(!e.isComposing)drawKeys()}
  answer.addEventListener("compositionend",()=>{raw=typingUnits(answer.value);drawKeys()})
  answer.addEventListener("keydown",e=>{
    if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return
    if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();check.click();return}
    if(!physical.checked)return
    const value=twoSetKey(e.code,e.shiftKey)
    if(value||e.code==="Space"||e.key==="Backspace"){
      e.preventDefault();type(e.key==="Backspace"?null:value||" ")
    }
  })
  function key(value,name,run,active=false){
    const b=click(run);b.textContent=value;b.setAttribute("aria-label",name)
    if(active)b.dataset.next="yes"
    return b
  }
  function drawKeys(){
    if(!resolved)return
    const guide=nextPracticeKey(resolved.target,raw,hint.checked)
    next.textContent=guide?.correction?t(11):guide?.value?t(12)+" · "+
      (guide.value===" "?t(13):(guide.shift?"Shift + ":"")+guide.value):""
    const focused=document.activeElement?.dataset.hbFreeKey
    keyboard.replaceChildren()
    for(const row of rows){
      const line=make("div")
      for(const code of row){
        const value=twoSetKey(code,shifted)
        const keyButton=key(value,value+" "+code.slice(3),()=>{
          const oneShot=shifted;shifted=false;type(value)
          if(oneShot)drawKeys()
        },guide?.code===code&&guide.shift===shifted)
        keyButton.dataset.hbFreeKey=code
        keyButton.append(make("small",code.slice(3)))
        line.append(keyButton)
      }
      keyboard.append(line)
    }
    const special=make("div")
    const shift=key("Shift","Shift",()=>{shifted=!shifted;drawKeys()},!!guide?.shift&&!shifted)
    shift.dataset.hbFreeKey="Shift"
    shift.setAttribute("aria-pressed",String(shifted))
    const space=key(t(13),t(13),()=>type(" "),guide?.value===" ")
    space.dataset.hbFreeKey="Space"
    const back=key(t(14),t(14),()=>type(null),!!guide?.correction)
    back.dataset.hbFreeKey="Backspace"
    special.append(shift,space,back)
    for(const symbol of new Set(typingUnits(resolved.target).filter(c=>/[^\p{Script=Hangul}\s]/u.test(c)))) {
      const b=key(symbol,symbol,()=>type(symbol),guide?.value===symbol)
      b.dataset.hbFreeKey="symbol:"+symbol
      special.append(b)
    }
    keyboard.append(special)
    if(focused)[...keyboard.querySelectorAll("button")].find(b=>b.dataset.hbFreeKey===focused)?.focus({preventScroll:true})
  }
  hint.onchange=drawKeys
  function draw(){
    summary.textContent=t(0);settingsTitle.textContent=settingsCopy[lang()];picker.setAttribute("aria-label",t(1))
    source.placeholder=t(2);source.setAttribute("aria-label",t(2));translate.textContent=dict(0)
    credit.textContent=dict(5)
    if(dictionaryState!==undefined)dictionaryNotice.textContent=dict(dictionaryState)
    reference.textContent=t(4);hear.textContent=t(5);hintText.textContent=" "+t(6);physicalText.textContent=" "+t(7)
    answer.placeholder=t(8);answer.setAttribute("aria-label",t(8));check.textContent=t(9)
    manualSummary.textContent=t(20);manualText.placeholder=t(20);manualText.setAttribute("aria-label",t(20))
    manualStart.textContent=t(22)
    if(statusIndex!==undefined)notice.textContent=statusText(statusIndex)
    if(resultIndex!==undefined)result.textContent=t(resultIndex)
    drawKeys()
  }
  const controls=make("div");controls.className="hb-free-controls";controls.append(hintLabel,physicalLabel)
  const settings=make("details"),settingsTitle=make("summary")
  settings.append(settingsTitle,controls)
  training.append(reference,targetText,hear,answer,next,keyboard,check,result,settings)
  const entry=make("div");entry.className="hb-practice-entry";entry.append(picker,source,translate)
  const targetBox=make("div");targetBox.className="hb-practice-target";targetBox.append(targetText,hear)
  training.insertBefore(targetBox,answer)
  panel.append(summary,entry,notice,dictionaryResults,training,manual)
  panel.addEventListener("toggle",()=>{if(!panel.open){audio.stop();window.speechSynthesis?.cancel()}})
  new MutationObserver(()=>{
    const preferred=defaultInputLanguage()
    if(picker.value!==preferred){picker.value=preferred;clear();status();dictionaryResults.hidden=true;manual.hidden=true;manual.open=false}
    draw()
  }).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]})
  anchor.before(panel)
  draw()
}
