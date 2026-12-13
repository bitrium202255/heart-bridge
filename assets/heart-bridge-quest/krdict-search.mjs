const languages = new Set(["en", "zh", "ja", "th"])
const dataRoot = new URL("./krdict-2026-11-v2/", import.meta.url)
const cache = new Map()

export function normalizeDictionaryQuery(value) {
  return value.normalize("NFKC").toLowerCase().replaceAll("ς", "σ").trim().replace(/\s+/gu, " ")
}

function loadJson(path) {
  const existing = cache.get(path)
  if (existing) {
    cache.delete(path)
    cache.set(path, existing)
    return existing
  }
  const pending = fetch(new URL(path, dataRoot)).then(response => {
    if (!response.ok) throw new Error("Dictionary index unavailable")
    return response.json()
  })
  cache.set(path, pending)
  if (cache.size > 7) cache.delete(cache.keys().next().value)
  pending.catch(() => {
    if (cache.get(path) === pending) cache.delete(path)
  })
  return pending
}

export async function searchKoreanDictionary(value, language) {
  if (!languages.has(language) || typeof value !== "string" || value.length > 500) return []
  const query = normalizeDictionaryQuery(value)
  if (!query) return []
  const manifest = await loadJson("manifest.json")
  const shard = (query.codePointAt(0) % manifest.buckets).toString(16).padStart(2, "0")
  const index = manifest.languages[language]
  if (!index.shards.includes(shard)) return []
  let file = shard
  const prefix = [...query].slice(0, 2)
  if (prefix.length === 2 && Object.hasOwn(index.splitShards, shard)) {
    if (!index.splitShards[shard].includes(prefix.join(""))) return []
    file += "-" + prefix.map(char => char.codePointAt(0).toString(16)).join("-")
  }
  const rows = await loadJson(language + "/" + file + ".json")
  let left = 0, right = rows.length
  while (left < right) {
    const middle = left + Math.floor((right - left) / 2)
    if (rows[middle][0] < query) left = middle + 1
    else right = middle
  }
  const matches = new Map()
  for (let i = left; i < rows.length && rows[i][0].startsWith(query); i++) {
    const [key, entries] = rows[i]
    for (const [target, label, sourceId] of entries) {
      if (!matches.has(target)) matches.set(target, { target, label, sourceId, exact:key === query })
      if (matches.size === 20) return [...matches.values()]
    }
  }
  return [...matches.values()]
}
