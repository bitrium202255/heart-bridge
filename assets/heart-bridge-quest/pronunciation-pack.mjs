function shardFor(text) {
  let hash = 2166136261
  for (const byte of new TextEncoder().encode(text)) hash = Math.imul(hash ^ byte, 16777619)
  return (hash & 8191).toString(16).padStart(4, "0")
}

export async function loadKoreanPronunciation(text, sourceId, reading = 0) {
  const { pronunciationShards } = await import("./pronunciation-v3/shards.mjs")
  const shard = shardFor(text)
  if (!pronunciationShards.has(shard)) return null
  const url = new URL("./pronunciation-v3/packs/" + shard + ".bin", import.meta.url)
  const response = await fetch(url, { signal: AbortSignal.timeout(12000) })
  if (!response.ok) return null
  const data = await response.arrayBuffer()
  const view = new DataView(data)
  if (data.byteLength < 8 || data.byteLength > 262144 || view.getUint32(0) !== 0x48425031) return null
  const headerSize = view.getUint32(4)
  if (headerSize > data.byteLength - 8) return null
  const entries = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 8, headerSize)))
  if (!Object.hasOwn(entries, text)) return null
  const entry = entries[text]
  const variants = Array.isArray(entry[0]) ? entry[0] : null
  const order = variants && entry[1][String(sourceId)]
  const index = order ? order[reading % order.length] : variants ? reading % variants.length : 0
  const [offset, length] = variants ? variants[index] : entry
  const start = 8 + headerSize + offset
  if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) || offset < 0 || length <= 0 || start + length > data.byteLength) return null
  return new Blob([data.slice(start, start + length)], { type: "audio/mpeg" })
}

export function createPronunciationPlayer() {
  let player, objectUrl, request = 0, previous, reading = 0
  function stop() {
    request++
    player?.pause()
    if (objectUrl) URL.revokeObjectURL(objectUrl)
    player = objectUrl = undefined
  }
  async function play(text, existing, fallback, sourceId) {
    stop()
    const id = request
    try {
      if (!existing) {
        const target = JSON.stringify([text, sourceId])
        reading = target === previous ? reading + 1 : 0
        previous = target
        const clip = await loadKoreanPronunciation(text, sourceId, reading)
        if (id !== request) return
        if (!clip) { fallback(); return }
        existing = objectUrl = URL.createObjectURL(clip)
      }
      player = new Audio(existing)
      player.preload = "none"
      await player.play()
    } catch {
      if (id === request) fallback()
    }
  }
  return { play, stop }
}
