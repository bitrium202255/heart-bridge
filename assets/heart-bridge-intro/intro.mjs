const languages = {
  ko: ["인트로 보기", "건너뛰기", "한국어로 이어지는 마음의 다리", "한국어를 배우고, 서로의 일상을 나누며 새로운 인연을 만나 보세요.", "화면 언어", "영상을 재생하지 못했습니다. 다시 재생하거나 건너뛰기를 누르세요."],
  en: ["Watch intro", "Skip", "Meet through Korean", "Learn Korean, share everyday life and make new connections.", "Display language", "The video could not play. Try again or skip."],
  zh: ["观看介绍", "跳过", "用韩语连接彼此", "学习韩语，分享日常，结识新朋友。", "界面语言", "视频无法播放。请重试或跳过。"],
  ja: ["紹介を見る", "スキップ", "韓国語で、心をつなぐ", "韓国語を学び、日常を分かち合い、新しい出会いを見つけましょう。", "表示言語", "動画を再生できませんでした。もう一度再生するか、スキップしてください。"],
  th: ["ดูวิดีโอแนะนำ", "ข้าม", "เชื่อมใจผ่านภาษาเกาหลี", "เรียนภาษาเกาหลี แบ่งปันเรื่องราวในชีวิต และพบเพื่อนใหม่", "ภาษาที่แสดง", "เล่นวิดีโอไม่ได้ โปรดลองอีกครั้งหรือกดข้าม"],
}

const intro = document.getElementById("hbIntro")
const poster = intro?.querySelector(".hb-poster-film")
const picker = document.getElementById("hbDisplayLanguage")
const start = document.getElementById("hbIntroStart")

if (intro && poster && picker && start) {
  const create = (tag, className) => Object.assign(document.createElement(tag), { className })
  const heading = document.getElementById("hbIntroTitle")
  const tagline = intro.querySelector(".hb-tagline")
  const description = document.getElementById("hbIntroDescription")
  const open = create("button", "hb-intro-play")
  const skip = create("button", "hb-intro-skip")
  const dialog = create("dialog", "hb-intro-player")
  const video = create("video", "hb-intro-movie")
  const status = create("p", "hb-intro-play-status")
  open.type = skip.type = "button"
  video.controls = true
  video.playsInline = true
  video.preload = "metadata"
  status.setAttribute("role", "status")
  dialog.append(skip, video, status)
  poster.removeAttribute("role")
  poster.removeAttribute("aria-label")
  poster.append(open)
  intro.querySelector(".hb-intro-card").append(dialog)
  intro.classList.add("hb-intro-approved")
  heading.textContent = "HEART BRIDGE"

  const locale = () => {
    const language = document.documentElement.lang.toLowerCase().split("-")[0]
    return Object.hasOwn(languages, language) ? language : "en"
  }
  function draw() {
    const [play, skipLabel, title, copy, label] = languages[locale()]
    open.textContent = "▶ " + play
    skip.textContent = skipLabel + " →"
    dialog.setAttribute("aria-label", play)
    picker.setAttribute("aria-label", label)
    tagline.textContent = title
    description.textContent = copy
  }
  function returnToStart() {
    video.pause()
    if (dialog.open) dialog.close()
    if (!intro.hidden) start.focus()
  }
  open.addEventListener("click", () => {
    const language = locale()
    status.textContent = ""
    video.src = new URL(`./HEART-BRIDGE-Intro-${language}.mp4`, import.meta.url).href
    dialog.showModal()
    video.play().catch(() => {
      if (dialog.open) status.textContent = languages[locale()][5]
    })
  })
  video.addEventListener("error", () => {
    if (dialog.open) status.textContent = languages[locale()][5]
  })
  skip.addEventListener("click", returnToStart)
  video.addEventListener("ended", returnToStart)
  dialog.addEventListener("close", () => video.pause())
  new MutationObserver(draw).observe(document.documentElement, { attributes:true, attributeFilter:["lang"] })
  new MutationObserver(() => {
    if (intro.hidden && dialog.open) returnToStart()
    if (!intro.hidden) draw()
  }).observe(intro, { attributes:true, attributeFilter:["hidden","class"] })
  window.addEventListener("pagehide", () => video.pause())
  draw()
}
