import { composeHangul, keyboard, languages, learningHelperEligible, learningHelperVisible,
  phrases, translateOnDevice, translatePhrase } from "./messenger-core.mjs"

const labels = {
  ko: ["한글 입력·번역 도우미","자음·모음 키보드","모국어 입력","문장 사전 번역","한국어 → 모국어","모국어 → 한국어","한국어 듣기","대화 입력란에 넣기","상황별 표현","저장한 표현","저장","삭제","등록된 표현을 번역합니다. 자유 문장 번역 서비스는 연결되지 않았습니다.","사전에 없는 표현입니다.","이 기기에 한국어 음성이 없습니다.","공백","한 글자 지우기","인사","대화","여행","기기에 저장할 수 없습니다.","저장한 표현이 없습니다.","입력란의 글자 제한을 넘었습니다.","한국어 발음 표기","이 기기에만 저장됩니다.","한국어 문장을 입력하거나 선택하세요."],
  en: ["Korean typing and translation","Hangul keyboard","Type in your language","Phrasebook translation","Korean → My language","My language → Korean","Listen in Korean","Insert into chat draft","Common phrases","Saved phrases","Save","Remove","Translates listed phrases. Free-text translation is not connected.","Phrase not found.","A Korean voice is unavailable on this device.","Space","Backspace","Greetings","Conversation","Travel","Cannot save on this device.","No saved phrases.","This would exceed the message limit.","Korean pronunciation","Saved on this device only.","Type or select a Korean sentence."],
  zh: ["韩语输入与翻译助手","韩文字母键盘","输入母语","常用语翻译","韩语 → 母语","母语 → 韩语","听韩语","插入聊天草稿","情景常用语","已保存的短语","保存","删除","仅翻译短语表中的内容，尚未连接自由文本翻译。","短语表中无此内容。","本设备没有可用的韩语语音。","空格","退格","问候","对话","旅行","无法在本设备保存。","暂无已保存的短语。","将超出消息字数限制。","韩语发音","仅保存在本设备。","请输入或选择韩语句子。"],
  ja: ["韓国語入力・翻訳ツール","ハングルキーボード","母語で入力","フレーズ集で翻訳","韓国語 → 母語","母語 → 韓国語","韓国語を聞く","入力欄に挿入","場面別フレーズ","保存したフレーズ","保存","削除","登録済みフレーズを翻訳します。自由文翻訳には未接続です。","フレーズが見つかりません。","端末に韓国語音声がありません。","空白","削除","あいさつ","会話","旅行","端末に保存できません。","保存したフレーズはありません。","メッセージの文字数制限を超えます。","韓国語の発音表記","この端末にのみ保存します。","韓国語の文を入力または選択してください。"],
  th: ["ตัวช่วยพิมพ์และแปลภาษาเกาหลี","แป้นพิมพ์ฮันกึล","พิมพ์ภาษาของคุณ","แปลจากคลังวลี","เกาหลี → ภาษาของฉัน","ภาษาของฉัน → เกาหลี","ฟังภาษาเกาหลี","ใส่ในร่างข้อความ","วลีตามสถานการณ์","วลีที่บันทึก","บันทึก","ลบ","แปลได้เฉพาะวลีในคลัง ยังไม่มีบริการแปลข้อความอิสระ","ไม่พบวลีนี้","อุปกรณ์นี้ไม่มีเสียงภาษาเกาหลี","เว้นวรรค","ลบตัวอักษร","ทักทาย","สนทนา","เดินทาง","บันทึกในอุปกรณ์ไม่ได้","ยังไม่มีวลีที่บันทึก","ข้อความจะยาวเกินกำหนด","คำอ่านภาษาเกาหลี","บันทึกในอุปกรณ์นี้เท่านั้น","พิมพ์หรือเลือกประโยคภาษาเกาหลี"],
}
const names = ["한국어", "English", "简体中文", "日本語", "ภาษาไทย"]
const deviceLabels = {
  ko: ["기기 번역", "이 언어 조합의 기기 번역 모델을 사용할 수 없습니다."],
  en: ["On-device translation", "An on-device model is unavailable for this language pair."],
  zh: ["设备端翻译", "此语言组合的设备端模型不可用。"],
  ja: ["端末内翻訳", "この言語の組み合わせで端末内モデルを利用できません。"],
  th: ["แปลบนอุปกรณ์", "ไม่มีโมเดลบนอุปกรณ์สำหรับคู่ภาษานี้"],
}
const displayLabels = {
  ko: ["번역", "학습 도우미 설정", "한글 학습 도우미 표시", "번역할 언어", "번역할 문장"],
  en: ["Translate", "Learning helper settings", "Show Korean learning tools", "Translation language", "Text to translate"],
  zh: ["翻译", "学习助手设置", "显示韩语学习工具", "翻译语言", "要翻译的句子"],
  ja: ["翻訳", "学習ツール設定", "韓国語学習ツールを表示", "翻訳言語", "翻訳する文"],
  th: ["แปล", "การตั้งค่าตัวช่วยเรียน", "แสดงตัวช่วยเรียนภาษาเกาหลี", "ภาษาที่จะแปล", "ข้อความที่จะแปล"],
}
const storageKey = "hb-messenger-saved-phrases-v1"
const language = value => languages.includes(value) ? value : "en"

export function createPhraseStore(storage) {
  const available = new Set(phrases.map(p => p[0]))
  return {
    read() {
      try {
        const ids = JSON.parse(storage.getItem(storageKey) ?? "[]")
        return Array.isArray(ids) ? [...new Set(ids.filter(id => available.has(id)))] : []
      } catch { return [] }
    },
    set(id, enabled) {
      if (!available.has(id)) return false
      const ids = new Set(this.read())
      if (enabled) ids.add(id)
      else ids.delete(id)
      try { storage.setItem(storageKey, JSON.stringify([...ids])); return true } catch { return false }
    },
  }
}

export function mountMessenger(document, readProfile = async () => null) {
  const win = document.defaultView
  if (document.documentElement.dataset.hbMessenger === "on") return
  document.documentElement.dataset.hbMessenger = "on"
  let storage
  try { storage = win.localStorage } catch {}
  const store = createPhraseStore(storage)
  const make = (tag, value) => {
    const element = document.createElement(tag)
    if (value !== undefined) element.textContent = value
    return element
  }
  const button = (text, action) => {
    const el = make("button", text)
    el.type = "button"
    el.addEventListener("click", action)
    return el
  }
  const redraw = []
  for (const id of ["message", "memberChatBody"]) {
    const draft = document.getElementById(id)
    if (!draft) continue
    const chat = document.getElementById(id === "message" ? "chat" : "memberChat")
    chat?.classList.add("hb-messenger")
    const details = make("details")
    details.className = "hb-message-helper"
    const summary = make("summary")
    details.append(summary)
    draft.after(details)
    let entered = "", source = language(document.documentElement.lang), userSelected = false
    let direction = "to-ko", current = null, activeKeys = null
    let profile = null, preference, generation = 0, settingsOpen = false
    const kind = id === "message" ? "pilot" : "member"
    const t = i => labels[language(document.documentElement.lang)][i]
    const profileKey = () => "hb-messenger-learning-v1:" + kind + ":" + profile.id
    draft.addEventListener("input", () => { activeKeys = null })
    draft.addEventListener("pointerdown", () => { activeKeys = null })
    draft.addEventListener("keydown", () => { activeKeys = null })

    function insert(start, end, value, status) {
      if (draft.maxLength >= 0 && draft.value.length - (end - start) + value.length > draft.maxLength) {
        status.textContent = t(22)
        return false
      }
      draft.setRangeText(value, start, end, "end")
      draft.dispatchEvent(new win.Event("input", { bubbles: true }))
      return true
    }

    function render() {
      const enabled = learningHelperVisible(profile, preference)
      const [translation, settings, settingLabel, languageLabel, textLabel] =
        displayLabels[language(document.documentElement.lang)]
      summary.textContent = enabled ? t(0) : translation
      if (!details.open) return
      while (summary.nextSibling) summary.nextSibling.remove()
      const status = make("p")
      status.setAttribute("role", "status")
      const keyPanel = make("details")
      keyPanel.append(make("summary", t(1)))
      for (const row of keyboard) {
        const keys = make("div")
        keys.className = "hb-message-keys"
        for (const key of row) keys.append(button(key, () => typeKey(key)))
        keyPanel.append(keys)
      }
      const actionRow = make("div")
      actionRow.className = "hb-message-actions"
      actionRow.append(button(t(15), () => typeKey(" ")), button(t(16), () => {
        if (activeKeys?.keys) return typeKey(null)
        const begin = draft.selectionStart, end = draft.selectionEnd
        if (begin !== end) insert(begin, end, "", status)
        else if (begin > 0) {
          const removed = Array.from(draft.value.slice(0, begin)).at(-1)
          insert(begin - removed.length, begin, "", status)
        }
      }))
      keyPanel.append(actionRow)
      function typeKey(key) {
        const prior = activeKeys ?? { start: draft.selectionStart, end: draft.selectionEnd, keys: "" }
        const keys = key === null ? prior.keys.slice(0, -1) : prior.keys + key
        const text = composeHangul(keys)
        if (insert(prior.start, prior.end, text, status)) {
          activeKeys = key === " " || !keys ? null : { start: prior.start, end: prior.start + text.length, keys }
        }
      }

      const native = make("select"), translateDirection = make("select")
      native.setAttribute("aria-label", enabled ? t(2) : languageLabel)
      for (const [i, value] of languages.entries()) {
        const option = make("option", names[i]); option.value = value; native.append(option)
      }
      native.value = source
      for (const [value, index] of [["to-ko", 4], ["from-ko", 3]]) {
        const option = make("option", t(index)); option.value = value; translateDirection.append(option)
      }
      translateDirection.value = direction
      const input = make("textarea")
      input.maxLength = 500
      input.rows = 2
      input.placeholder = enabled ? t(2) : textLabel
      input.setAttribute("aria-label", enabled ? t(2) : textLabel)
      input.value = entered
      const preview = make("p")
      preview.className = "hb-message-preview"
      preview.setAttribute("aria-live", "polite")
      const use = button(t(7), () => {
        if (!current) return
        activeKeys = null
        insert(draft.selectionStart, draft.selectionEnd, current.text, status)
      })
      function show(value) {
        current = value
        use.disabled = !value
        preview.textContent = value ? [
          value.text, enabled && value.roman ? t(23) + " · " + value.roman : "", enabled ? value.meaning : "",
        ].filter(Boolean).join("\n") : ""
      }
      native.onchange = () => { userSelected = true; source = native.value; show(null); status.textContent = "" }
      translateDirection.onchange = () => { direction = translateDirection.value; show(null); status.textContent = "" }
      input.oninput = () => { entered = input.value; show(null); status.textContent = "" }
      const actions = make("div")
      actions.className = "hb-message-actions"
      actions.append(button(t(3), () => {
        const value = direction === "to-ko" ? translatePhrase(entered, source, "ko") : translatePhrase(entered, "ko", source)
        show(value && { ...value, meaning: direction === "to-ko" ? entered.trim() : "" })
        status.textContent = current ? "" : t(13)
      }), use)
      const listen = button(t(6), () => {
        const candidate = (entered || draft.value).trim()
        const text = current?.korean ||
          (/\p{Script=Hangul}/u.test(candidate) &&
            /^[\s\p{Script=Hangul}\p{P}0-9]+$/u.test(candidate) ? candidate : "")
        if (!text) { status.textContent = t(25); return }
        const synth = win.speechSynthesis
        const voice = synth?.getVoices().find(v => /^ko(?:-|$)/i.test(v.lang) && v.localService)
        if (!voice || typeof win.SpeechSynthesisUtterance !== "function") { status.textContent = t(14); return }
        const utterance = new win.SpeechSynthesisUtterance(text)
        utterance.voice = voice
        utterance.lang = "ko-KR"
        utterance.onerror = () => { status.textContent = t(14) }
        synth.cancel()
        synth.speak(utterance)
      })
      if (enabled) actions.append(listen)
      if (win.Translator?.availability && win.Translator?.create) {
        const [title, unavailable] = deviceLabels[language(document.documentElement.lang)]
        const device = button(title, async () => {
          const before = [entered, source, direction]
          device.disabled = true
          const value = direction === "to-ko"
            ? await translateOnDevice(win.Translator, entered, source, "ko")
            : await translateOnDevice(win.Translator, entered, "ko", source)
          if (!device.isConnected) return
          device.disabled = false
          if (before[0] !== entered || before[1] !== source || before[2] !== direction) return
          show(value && { text: value, korean: direction === "to-ko" ? value : entered,
            meaning: direction === "to-ko" ? entered.trim() : "" })
          status.textContent = value ? "" : unavailable
        })
        actions.prepend(device)
      }
      const catalog = make("details")
      const saved = make("details")
      catalog.append(make("summary", t(8)))
      saved.append(make("summary", t(9)), make("p", t(24)))
      const savedItems = make("div")
      saved.append(savedItems)
      function phraseRow(row, isSaved) {
        const [key, , roman, translations] = row
        const wrapper = make("div")
        wrapper.className = "hb-message-phrase"
        const meaning = () => translations[languages.indexOf(source)]
        wrapper.append(make("strong", translations[0]), make("span", roman + " · " + meaning()),
          button(t(7), () => {
            activeKeys = null
            insert(draft.selectionStart, draft.selectionEnd, translations[0], status)
          }),
          button(t(6), () => { show({ text: meaning(), korean: translations[0], roman }); listen.click() }),
          button(t(isSaved ? 11 : 10), () => {
            if (!store.set(key, !isSaved)) status.textContent = t(20)
            refreshSaved()
          }))
        return wrapper
      }
      function refreshSaved() {
        const ids = store.read()
        savedItems.replaceChildren(...(ids.length ? phrases.filter(row => ids.includes(row[0]))
          .map(row => phraseRow(row, true)) : [make("p", t(21))]))
      }
      function refreshCatalog() {
        while (catalog.firstChild.nextSibling) catalog.firstChild.nextSibling.remove()
        for (const [category, index] of [["greeting", 17], ["conversation", 18], ["travel", 19]]) {
          catalog.append(make("h4", t(index)), ...phrases.filter(row => row[1] === category).map(row => phraseRow(row, false)))
        }
        refreshSaved()
      }
      native.addEventListener("change", refreshCatalog)
      show(current)
      if (enabled) details.append(keyPanel)
      details.append(make("p", t(12)), native, translateDirection, input, actions, preview)
      if (enabled) { refreshCatalog(); details.append(catalog, saved) }
      if (learningHelperEligible(profile)) {
        const preferences = make("details")
        preferences.open = settingsOpen
        preferences.addEventListener("toggle", () => { settingsOpen = preferences.open })
        const toggle = make("input")
        toggle.type = "checkbox"
        toggle.checked = enabled
        toggle.addEventListener("change", () => {
          preference = toggle.checked
          activeKeys = null
          try { storage.setItem(profileKey(), preference ? "on" : "off") } catch {}
          render()
        })
        const label = make("label")
        label.append(toggle, " " + settingLabel)
        preferences.append(make("summary", settings), label)
        details.append(preferences)
      }
      details.append(status)
    }
    async function refreshProfile() {
      const request = ++generation
      let result
      try { result = chat && !chat.hidden && await readProfile(kind) } catch {}
      if (request !== generation) return
      if (result?.kind !== kind || typeof result.id !== "string" || !result.id) result = null
      if (JSON.stringify(result) === JSON.stringify(profile)) return
      profile = result
      preference = undefined
      activeKeys = null
      if (learningHelperEligible(profile)) {
        try { preference = storage.getItem(profileKey()) !== "off" } catch {}
        if (!userSelected) source = profile.language
      }
      render()
    }
    details.addEventListener("toggle", () => {
      if (!details.open) activeKeys = null
      else void refreshProfile()
      render()
    })
    if (chat) new win.MutationObserver(() => { void refreshProfile() })
      .observe(chat, { attributes: true, attributeFilter: ["hidden"] })
    if (kind === "member") document.addEventListener("hb-member-languages-saved", () => { void refreshProfile() })
    redraw.push(() => {
      if (!userSelected) source = learningHelperEligible(profile) ? profile.language : language(document.documentElement.lang)
      current = null
      render()
    })
    render()
    void refreshProfile()
  }
  new win.MutationObserver(() => redraw.forEach(render => render()))
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] })
}
