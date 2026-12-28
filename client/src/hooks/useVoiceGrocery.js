import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

const SpeechRecognitionAPI =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null

// Native Hindi words (Devanagari & Romanized Hinglish)
const HINDI_WORDS = new Set([
  'aloo', 'aalu', 'alu', 'allu', 'aalo', 'आलू',
  'tamatar', 'tamaatar', 'टमाटर',
  'palak', 'paalak', 'पालक',
  'pyaz', 'pyaaz', 'piyaz', 'pyaj', 'प्याज', 'प्याज़',
  'doodh', 'dudh', 'dood', 'dooth', 'दूध',
  'paneer', 'panir', 'पनीर',
  'anda', 'ande', 'anday', 'अंडा', 'अंडे',
  'gajar', 'gaajar', 'गाजर',
  'kela', 'kele', 'केला', 'केले',
  'seb', 'saib', 'सेब',
  'aam', 'आम',
  'chawal', 'chaawal', 'chaval', 'चावल',
  'atta', 'aata', 'ata', 'आटा',
  'dahi', 'dahee', 'दही',
  'cheeni', 'chini', 'चीनी',
  'namak', 'nammak', 'नमक',
  'tel', 'तेल',
  'chai', 'चाय',
  'dal', 'daal', 'dhal', 'दाल',
  'nimbu', 'neembu', 'limbu', 'नींबू', 'निम्बू',
  'angoor', 'angur', 'अंगूर',
  'santra', 'santara', 'संतरा',
  'adrak', 'adhrak', 'adarak', 'अदरक',
  'bhutta', 'makka', 'मक्का', 'भुट्टा',
  'makkhan', 'मक्खन',
  'lahsun', 'lehsun', 'lasun', 'लहसुन',
  'matar', 'mutter', 'मटर',
  'gobhi', 'gobi', 'गोभी', 'पत्तागोभी',
  'kheera', 'khira', 'kakdi', 'खीरा', 'ककड़ी',
  'chukandar', 'चुकंदर',
  'kaddu', 'कद्दू',
  'lauki', 'louki', 'ghiya', 'doodhi', 'लौकी', 'घिया',
  'amla', 'aanwala', 'आंवला', 'आँवला',
  'anar', 'anaar', 'अनार',
  'nariyal', 'नारियल',
  'tarbooz', 'tarbuj', 'तरबूज',
  'kharbooja', 'kharbuja', 'खरबूजा',
  'papita', 'papeeta', 'पपीता',
  'chikoo', 'chiku', 'चीकू',
  'chaas', 'chaach', 'chach', 'mattha', 'छाछ', 'मट्ठा',
  'sevai', 'sewai', 'सेवई',
  'bhindi', 'भिंडी', 'भिन्डी',
  'dhaniya', 'dhania', 'धनिया',
  'mirch', 'mirchi', 'मिर्च', 'मिर्ची',
  'ghee', 'घी',
  'toor', 'arhar', 'तूर', 'अरहर',
  'moong', 'mung', 'मूंग', 'मूँग',
  'फूलगोभी',
  'aadha', 'adha', 'aadhi', 'adhi', 'आधा', 'आधी',
  'pao', 'paav', 'pav', 'पाव',
  'ek', 'do', 'teen', 'char', 'chaar', 'paanch', 'panch', 'chhe', 'darjan',
  'एक', 'दो', 'तीन', 'चार', 'पांच', 'पाँच', 'छह', 'दर्जन',
  'aur', 'और', 'mujhe', 'मुझे', 'chahiye', 'चाहिए', 'dena', 'देना', 'lao', 'लाओ',
])

// Devanagari native Hindi -> clean Romanized Hinglish (optional readability + guaranteed matching)
const DEVANAGARI_HINDI_MAP = {
  'आलू': 'aloo',
  'टमाटर': 'tamatar',
  'पालक': 'palak',
  'प्याज': 'pyaz',
  'प्याज़': 'pyaz',
  'दूध': 'doodh',
  'पनीर': 'paneer',
  'अंडा': 'anda',
  'अंडे': 'ande',
  'गाजर': 'gajar',
  'केला': 'kela',
  'केले': 'kele',
  'सेब': 'seb',
  'आम': 'aam',
  'चावल': 'chawal',
  'आटा': 'atta',
  'दही': 'dahi',
  'चीनी': 'cheeni',
  'नमक': 'namak',
  'तेल': 'tel',
  'चाय': 'chai',
  'दाल': 'dal',
  'नींबू': 'nimbu',
  'निम्बू': 'nimbu',
  'अंगूर': 'angoor',
  'संतरा': 'santra',
  'अदरक': 'adrak',
  'मक्का': 'corn',
  'भुट्टा': 'corn',
  'मक्खन': 'butter',
  'लहसुन': 'garlic',
  'मटर': 'peas',
  'गोभी': 'cabbage',
  'पत्तागोभी': 'cabbage',
  'खीरा': 'cucumber',
  'ककड़ी': 'cucumber',
  'चुकंदर': 'beetroot',
  'कद्दू': 'pumpkin',
  'लौकी': 'bottle gourd',
  'घिया': 'bottle gourd',
  'आंवला': 'amla',
  'आँवला': 'amla',
  'अनार': 'pomegranate',
  'नारियल': 'coconut',
  'तरबूज': 'watermelon',
  'खरबूजा': 'muskmelon',
  'पपीता': 'papaya',
  'चीकू': 'chikoo',
  'छाछ': 'buttermilk',
  'मट्ठा': 'buttermilk',
  'सेवई': 'vermicelli',
  'भिंडी': 'bhindi',
  'भिन्डी': 'bhindi',
  'धनिया': 'coriander',
  'मिर्च': 'chilli',
  'मिर्ची': 'chilli',
  'घी': 'ghee',
  'तूर': 'toor',
  'अरहर': 'toor',
  'मूंग': 'moong',
  'मूँग': 'moong',
  'फूलगोभी': 'cauliflower',
  'आधा': 'aadha',
  'आधी': 'aadha',
  'पाव': '0.25',
  'एक': '1',
  'दो': '2',
  'तीन': '3',
  'चार': '4',
  'पांच': '5',
  'पाँच': '5',
  'छह': '6',
  'दर्जन': '12',
  'किलोग्राम': 'kg',
  'किलो': 'kg',
  'केजी': 'kg',
  'ग्राम': 'g',
  'लीटर': 'L',
  'लिटर': 'L',
  'मिलीलीटर': 'ml',
  'एमएल': 'ml',
  'पैकेट': 'pack',
  'पैक': 'pack',
  'पीस': 'pcs',
}

// Common Devanagari transliterations of English grocery words
const DEVANAGARI_ENGLISH_MAP = {
  'पोटैटो': 'potato', 'पोटेटो': 'potato', 'पोटैटोज': 'potatoes',
  'टोमैटो': 'tomato', 'टोमेटो': 'tomato', 'टोमैटोज': 'tomatoes',
  'स्पिनच': 'spinach', 'ओनियन': 'onion', 'अनियन': 'onion',
  'मिल्क': 'milk', 'अमूल': 'amul', 'ब्रेड': 'bread', 'ब्राउन': 'brown',
  'होल': 'whole', 'व्हीट': 'wheat', 'फ्लोर': 'flour',
  'एग': 'egg', 'एग्स': 'eggs', 'कैरट': 'carrot', 'कैरट्स': 'carrots',
  'बनाना': 'banana', 'बनानाज': 'bananas', 'एप्पल': 'apple', 'एप्पल्स': 'apples',
  'मैंगो': 'mango', 'राइस': 'rice', 'बासमती': 'basmati',
  'चीज': 'cheese', 'चीज़': 'cheese', 'बटर': 'butter', 'योगर्ट': 'yogurt',
  'शुगर': 'sugar', 'सॉल्ट': 'salt', 'ऑयल': 'oil', 'टी': 'tea',
  'लेमन': 'lemon', 'ग्रेप्स': 'grapes', 'ऑरेंज': 'orange', 'जिंजर': 'ginger',
  'कॉर्न': 'corn', 'मैगी': 'maggi', 'मैग्गी': 'maggi', 'ओट्स': 'oats',
  'कोक': 'coke', 'कोका': 'coca', 'कोला': 'cola', 'पेप्सी': 'pepsi',
  'स्प्राइट': 'sprite', 'फैंटा': 'fanta', 'सेवन': '7', 'अप': 'up',
  'केक': 'cake', 'चॉकलेट': 'chocolate', 'वनीला': 'vanilla', 'मफिन': 'muffins',
  'क्विनोआ': 'quinoa', 'बार्ली': 'barley', 'सूप': 'soup', 'यिप्पी': 'yippee',
  'ब्रोकली': 'broccoli', 'मशरूम': 'mushroom', 'कैबेज': 'cabbage',
  'लीची': 'litchi', 'चेरी': 'cherry', 'कुरकुरे': 'kurkure',
  'बिस्कुट': 'biscuit', 'कुकीज': 'cookies', 'चिप्स': 'chips',
  'मूसली': 'muesli', 'चोकोस': 'chocos', 'गार्लिक': 'garlic',
}

const CORE_GROCERY_WORDS = new Set([
  ...HINDI_WORDS,
  ...Object.values(DEVANAGARI_ENGLISH_MAP),
  'kg', 'kilo', 'kilos', 'gram', 'grams', 'g', 'liter', 'litre', 'l', 'ml', 'pack', 'packet', 'pcs', 'dozen', 'half', 'quarter',
  'किलो', 'ग्राम', 'लीटर', 'पैकेट', 'दर्जन',
])

// Common Chrome en-IN phonetic mis-transcriptions of Hinglish grocery words
const HINGLISH_PHONETIC_FIXES = [
  [/\b(?:other|order)\s+(kilo|kg|liter|litre)\b/gi, 'aadha $1'],
  [/\b(?:aloe|alloo|aalo|allu|hello)\b(?=\s|$|,)/gi, 'aloo'],
  [/\b(?:dude|dood|dooth|tooth)\b/gi, 'doodh'],
  [/\b(?:palace|pollock|polak|paluck)\b/gi, 'palak'],
  [/\b(?:pioneer|panera|panner|panir)\b/gi, 'paneer'],
  [/\b(?:piyaz|piaz|pyaj|piyaj|pias)\b/gi, 'pyaz'],
  [/\b(?:tamaatar|tamater)\b/gi, 'tamatar'],
  [/\b(?:gaajar|gazer|gadget)\b/gi, 'gajar'],
  [/\b(?:kayla|kaila)\b/gi, 'kela'],
  [/\b(?:chaval|chaawal|shawl)\b/gi, 'chawal'],
  [/\b(?:aata|aatta|auto)\b(?=\s|$|,)/gi, 'atta'],
  [/\b(?:dahee|dahin)\b/gi, 'dahi'],
  [/\b(?:genie|chinnie)\b/gi, 'cheeni'],
  [/\b(?:nammak|nomad)\b/gi, 'namak'],
  [/\b(?:dhal|doll)\b/gi, 'dal'],
  [/\b(?:neembu|limbu|bimbo)\b/gi, 'nimbu'],
  [/\b(?:angur|anchor)\b/gi, 'angoor'],
  [/\b(?:santara|santa)\b/gi, 'santra'],
  [/\b(?:adhrak|adarak)\b/gi, 'adrak'],
  [/\b(?:anday|under)\b/gi, 'anda'],
  [/\b(?:ek|aik)\b/gi, '1'],
  [/\b(?:do|doh)\b(?=\s+(?:kilo|kg|gram|g|liter|litre|l|pack|packet|bread|milk|doodh|paneer|aloo|pyaz|tamatar|palak|anda|ande))/gi, '2'],
  [/\b(?:teen)\b/gi, '3'],
  [/\b(?:char|chaar)\b/gi, '4'],
  [/\b(?:paanch|panch)\b/gi, '5'],
  [/\b(?:chhe)\b/gi, '6'],
  [/\b(?:pao|paav|pav)\b/gi, '0.25'],
]

// Lightweight Devanagari -> Latin phonetic transliterator for auto-matching English words spoken in hi-IN
const DEV_VOWELS = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ॲ': 'a', 'ऋ': 'ri',
}
const DEV_MATRAS = {
  'ा': 'a', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'e', 'ृ': 'ri',
}
const DEV_CONSONANTS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'f', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh',
  'ष': 'sh', 'स': 's', 'ह': 'h', 'ळ': 'l',
}

function devanagariToLatin(word) {
  let out = ''
  const chars = [...word.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 2406))]
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const next = chars[i + 1]
    if (ch === '़') continue // nukta
    if (ch === 'ं' || ch === 'ँ') {
      out += 'n'
      continue
    }
    if (DEV_VOWELS[ch]) {
      out += DEV_VOWELS[ch]
      continue
    }
    if (DEV_CONSONANTS[ch]) {
      out += DEV_CONSONANTS[ch]
      if (next === '्') {
        i++ // virama suppresses implicit 'a'
      } else if (DEV_MATRAS[next]) {
        out += DEV_MATRAS[next]
        i++
      } else if (i < chars.length - 1 && next !== 'ं' && next !== 'ँ') {
        out += 'a'
      }
      continue
    }
    if (DEV_MATRAS[ch]) {
      out += DEV_MATRAS[ch]
      continue
    }
    out += ch
  }
  return out
}

function editDistance(a, b) {
  if (a === b) return 0
  if (!a.length) return b.length
  if (!b.length) return a.length
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0]
    prev[0] = i
    for (let j = 1; j <= b.length; j++) {
      const temp = prev[j]
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + cost)
      diag = temp
    }
  }
  return prev[b.length]
}

function fuzzyMatchCatalogWord(latinWord, catalogWords) {
  if (!latinWord || latinWord.length < 3) return null
  if (catalogWords.has(latinWord)) return latinWord
  let bestWord = null
  let bestDist = Infinity
  for (const cw of catalogWords) {
    if (cw.length < 3 || Math.abs(cw.length - latinWord.length) > 2) continue
    const d = editDistance(latinWord, cw)
    const maxAllowed = cw.length <= 4 ? 1 : 2
    if (d <= maxAllowed && d < bestDist) {
      bestDist = d
      bestWord = cw
    }
  }
  return bestWord
}

export function fixHinglishPhonetics(text) {
  let out = text
  for (const [pattern, replacement] of HINGLISH_PHONETIC_FIXES) {
    out = out.replace(pattern, replacement)
  }
  return out
}

/**
 * Guesses per-word language (English vs Hindi) and normalizes Devanagari-transliterated
 * English words against the store catalog so mixed English + Hindi speech works seamlessly.
 */
export function resolveMixedLanguageText(raw, catalogWords = new Set()) {
  const preFixed = fixHinglishPhonetics((raw || '').trim())
  if (!preFixed) return { text: '', detectedLang: null }

  let hiCount = 0
  let enCount = 0

  const tokens = preFixed.split(/(\s+|[,;\n।]+)/)
  const resolved = tokens.map((tok) => {
    if (!tok || /^[\s,;\n।]+$/.test(tok)) return tok
    const lower = tok.toLowerCase()

    // Pure numbers & standard units don't count toward language guess
    if (/^\d+(?:\.\d+)?$/.test(lower) || /^(kg|g|l|ml|pcs|pack|packets?|kilos?|grams?|liters?|litres?)$/.test(lower)) {
      return tok
    }

    // 1. Direct Devanagari English loanword (e.g. मिल्क -> milk, ब्रेड -> bread)
    if (DEVANAGARI_ENGLISH_MAP[tok]) {
      enCount++
      return DEVANAGARI_ENGLISH_MAP[tok]
    }

    // 2. Direct Devanagari Hindi word / unit (e.g. आलू -> aloo, किलो -> kg)
    if (DEVANAGARI_HINDI_MAP[tok]) {
      if (HINDI_WORDS.has(tok)) hiCount++
      return DEVANAGARI_HINDI_MAP[tok]
    }

    // 3. Any other Devanagari word: transliterate & check if it's an English catalog product
    if (/[\u0900-\u097F]/.test(tok)) {
      const latin = devanagariToLatin(tok).toLowerCase()
      const matchedEnglish = fuzzyMatchCatalogWord(latin, catalogWords)
      if (matchedEnglish) {
        enCount++
        return matchedEnglish
      }
      hiCount++
      return tok
    }

    // 4. Latin word: guess whether it's Romanized Hindi (Hinglish) or English
    if (HINDI_WORDS.has(lower)) {
      hiCount++
      return tok
    }

    if (/^[a-z]+$/i.test(lower) && lower.length > 1) {
      enCount++
    }
    return tok
  })

  let detectedLang = null
  if (hiCount > 0 && enCount > 0) detectedLang = 'Hinglish'
  else if (hiCount > 0) detectedLang = 'Hindi'
  else if (enCount > 0) detectedLang = 'English'

  return { text: resolved.join(''), detectedLang }
}

function scoreCandidate(transcript, catalogWords) {
  const { text } = resolveMixedLanguageText(transcript, catalogWords)
  const words = text.toLowerCase().split(/[^\p{L}\p{M}\d]+/u).filter(Boolean)
  let score = 0
  for (const w of words) {
    if (/^\d+(?:\.\d+)?$/.test(w)) score += 1.5
    if (CORE_GROCERY_WORDS.has(w)) score += 4
    if (catalogWords.has(w)) score += 5
  }
  return score
}

function pickBestAlternative(resultList, catalogWords) {
  if (!resultList || !resultList.length) return ''
  let best = resultList[0]?.transcript || ''
  let bestScore = scoreCandidate(best, catalogWords) + (resultList[0]?.confidence || 0)

  for (let i = 1; i < resultList.length; i++) {
    const candidate = resultList[i]?.transcript || ''
    if (!candidate) continue
    const s = scoreCandidate(candidate, catalogWords) + (resultList[i]?.confidence || 0) * 0.5
    if (s > bestScore) {
      bestScore = s
      best = candidate
    }
  }
  return best
}

/**
 * Extracts optional voice commands (budget, clear), guesses language, and returns clean grocery items.
 */
export function parseVoiceTranscript(raw, catalogWords = new Set()) {
  const { text: resolvedText, detectedLang } = resolveMixedLanguageText(raw, catalogWords)
  let cleaned = resolvedText.trim()
  if (!cleaned) return { items: [], budget: null, clear: false, detectedLang: null }

  if (/^(?:clear|reset|empty)\s+(?:the\s+)?list$|लिस्ट\s*(?:साफ|क्लियर|हटा)/i.test(cleaned)) {
    return { items: [], budget: null, clear: true, detectedLang }
  }

  let budget = null
  const budgetRegex =
    /(?:(?:my\s+)?budget(?:\s+is)?|under|within|बजट)\s*(?:rs\.?|rupees|₹|\$|inr|usd|रुपये|रुपए)?\s*(\d+(?:\.\d{1,2})?)/i
  const budgetMatch = cleaned.match(budgetRegex)
  if (budgetMatch) {
    budget = budgetMatch[1]
    cleaned = cleaned.replace(budgetRegex, ' ').trim()
  }

  const items = cleaned
    .replace(/\b(?:comma|new line|next item)\b/gi, '\n')
    .split(/[,;\n।]+|\s+(?:and|aur|or|और|plus|तथा)\s+/i)
    .map((s) =>
      s
        .replace(/^(?:add|please add|i need|i want|buy|get|also|mujhe|मुझे)\s+/i, '')
        .replace(/\s+(?:please|chahiye|chahie|chaiye|dena|lao|चाहिए|देना|लाओ)$/i, '')
        .trim()
    )
    .filter(Boolean)

  return { items, budget, clear: false, detectedLang }
}

const ERROR_MESSAGES = {
  'not-allowed':
    'Microphone access was denied. Click the lock/mic icon in your browser address bar and allow microphone access.',
  'service-not-allowed':
    'Speech recognition service is blocked in this browser. Check browser permissions or try Chrome.',
  'audio-capture':
    'No microphone was found. Check that your mic is connected and not muted in system settings.',
  network:
    'Speech service could not connect (network error). Ensure you are online and using Chrome/Edge (some browsers like Brave block Web Speech API).',
  'language-not-supported':
    'Selected voice language is not supported by your browser. Try switching to English (India) or English (US).',
}

export function useVoiceGrocery({
  lang = 'auto',
  products = [],
  onResult,
  onClear,
  onBudget,
  onStop,
}) {
  const supported = Boolean(SpeechRecognitionAPI)
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [detectedLang, setDetectedLang] = useState(null)
  const [error, setError] = useState('')
  const [speaking, setSpeaking] = useState(false)
  const [audioLevel, setAudioLevel] = useState(0)

  const recognitionRef = useRef(null)
  const sessionIdRef = useRef(0)
  const manualStopRef = useRef(false)
  const latestInterimRef = useRef('')
  const streamRef = useRef(null)
  const audioCtxRef = useRef(null)
  const rafRef = useRef(null)

  const catalogWords = useMemo(() => {
    const set = new Set()
    for (const p of products) {
      const text = `${p.name || ''} ${p.brand || ''} ${p.category || ''}`.toLowerCase()
      for (const w of text.split(/[^\p{L}\p{M}\d]+/u)) {
        if (w.length > 1) set.add(w)
      }
    }
    return set
  }, [products])

  const catalogWordsRef = useRef(catalogWords)
  catalogWordsRef.current = catalogWords

  const callbacksRef = useRef({ onResult, onClear, onBudget, onStop })
  callbacksRef.current = { onResult, onClear, onBudget, onStop }

  // In 'auto' mode, use Chrome's bilingual hi-IN acoustic model + automatic EN/HI word detection & transliteration
  const recognitionLang = lang === 'auto' ? 'hi-IN' : lang

  const stopAudioMeter = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {})
      audioCtxRef.current = null
    }
    setAudioLevel(0)
  }, [])

  const startAudioMeter = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) return true
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream
      const AudioCtx = window.AudioContext || window.webkitAudioContext
      if (AudioCtx) {
        const ctx = new AudioCtx()
        audioCtxRef.current = ctx
        const source = ctx.createMediaStreamSource(stream)
        const analyser = ctx.createAnalyser()
        analyser.fftSize = 256
        source.connect(analyser)
        const data = new Uint8Array(analyser.frequencyBinCount)

        const tick = () => {
          analyser.getByteFrequencyData(data)
          let sum = 0
          for (let i = 0; i < data.length; i++) sum += data[i]
          const avg = sum / data.length
          setAudioLevel(Math.min(1, avg / 55))
          rafRef.current = requestAnimationFrame(tick)
        }
        tick()
      }
      return true
    } catch (err) {
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setError(ERROR_MESSAGES['not-allowed'])
        return false
      }
      if (err?.name === 'NotFoundError' || err?.name === 'DevicesNotFoundError') {
        setError(ERROR_MESSAGES['audio-capture'])
        return false
      }
      return true
    }
  }, [])

  const commitTranscript = useCallback((rawText) => {
    const parsed = parseVoiceTranscript(rawText, catalogWordsRef.current)
    if (parsed.detectedLang) setDetectedLang(parsed.detectedLang)
    if (parsed.clear) {
      callbacksRef.current.onClear?.()
    } else {
      if (parsed.budget) callbacksRef.current.onBudget?.(parsed.budget)
      if (parsed.items.length) callbacksRef.current.onResult?.(parsed.items, parsed.detectedLang)
    }
  }, [])

  const stop = useCallback(() => {
    manualStopRef.current = true
    if (latestInterimRef.current.trim()) {
      const pending = latestInterimRef.current
      latestInterimRef.current = ''
      setInterim('')
      commitTranscript(pending)
    }
    try {
      recognitionRef.current?.stop()
    } catch {
      // ignore if already stopped
    }
    stopAudioMeter()
  }, [commitTranscript, stopAudioMeter])

  const start = useCallback(async () => {
    if (!SpeechRecognitionAPI) {
      setError('Voice input is not supported in this browser. Try Chrome, Edge, or Safari.')
      return
    }
    setError('')
    setInterim('')
    setDetectedLang(null)
    latestInterimRef.current = ''
    manualStopRef.current = false

    const mySession = ++sessionIdRef.current

    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null
        recognitionRef.current.onerror = null
        recognitionRef.current.onresult = null
        recognitionRef.current.abort()
      } catch {
        // ignore
      }
      recognitionRef.current = null
    }

    const micOk = await startAudioMeter()
    if (!micOk || sessionIdRef.current !== mySession) return

    const launchRecognition = () => {
      if (sessionIdRef.current !== mySession || manualStopRef.current) return

      const recognition = new SpeechRecognitionAPI()
      recognition.lang = recognitionLang
      recognition.continuous = true
      recognition.interimResults = true
      recognition.maxAlternatives = 5

      recognition.onstart = () => {
        if (sessionIdRef.current !== mySession) return
        setListening(true)
        setError('')
      }

      recognition.onresult = (event) => {
        if (sessionIdRef.current !== mySession) return
        let interimText = ''
        let finalChunk = ''

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const bestTranscript = pickBestAlternative(event.results[i], catalogWordsRef.current)
          if (event.results[i].isFinal) {
            finalChunk += ' ' + bestTranscript
          } else {
            interimText += bestTranscript
          }
        }

        const trimmedInterim = interimText.trim()
        latestInterimRef.current = trimmedInterim
        if (trimmedInterim) {
          const liveResolved = resolveMixedLanguageText(trimmedInterim, catalogWordsRef.current)
          setInterim(liveResolved.text)
          if (liveResolved.detectedLang) setDetectedLang(liveResolved.detectedLang)
        } else {
          setInterim('')
        }

        if (finalChunk.trim()) {
          latestInterimRef.current = trimmedInterim
          commitTranscript(finalChunk)
        }
      }

      recognition.onerror = (event) => {
        if (sessionIdRef.current !== mySession) return
        if (event.error === 'no-speech' || event.error === 'aborted') {
          return
        }
        manualStopRef.current = true
        setError(ERROR_MESSAGES[event.error] || `Voice error: ${event.error}`)
        setListening(false)
        setInterim('')
        latestInterimRef.current = ''
        stopAudioMeter()
      }

      recognition.onend = () => {
        if (sessionIdRef.current !== mySession) return

        if (latestInterimRef.current.trim()) {
          const pending = latestInterimRef.current
          latestInterimRef.current = ''
          setInterim('')
          commitTranscript(pending)
        }

        if (!manualStopRef.current) {
          setTimeout(() => {
            if (sessionIdRef.current === mySession && !manualStopRef.current) {
              try {
                launchRecognition()
              } catch {
                setListening(false)
                stopAudioMeter()
              }
            }
          }, 150)
          return
        }

        setListening(false)
        setInterim('')
        stopAudioMeter()
        callbacksRef.current.onStop?.()
      }

      recognitionRef.current = recognition
      try {
        recognition.start()
      } catch (e) {
        manualStopRef.current = true
        setError(e.message || 'Could not start microphone')
        setListening(false)
        stopAudioMeter()
      }
    }

    launchRecognition()
  }, [recognitionLang, commitTranscript, startAudioMeter, stopAudioMeter])

  const toggle = useCallback(() => {
    if (listening) stop()
    else start()
  }, [listening, start, stop])

  const ttsSupported = typeof window !== 'undefined' && 'speechSynthesis' in window

  const stopSpeaking = useCallback(() => {
    if (!ttsSupported) return
    window.speechSynthesis.cancel()
    setSpeaking(false)
  }, [ttsSupported])

  const speak = useCallback(
    (textToRead) => {
      if (!ttsSupported || !textToRead) return
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(textToRead)
      utterance.lang = lang === 'auto' ? 'en-IN' : lang
      utterance.rate = 1.02
      utterance.onstart = () => setSpeaking(true)
      utterance.onend = () => setSpeaking(false)
      utterance.onerror = () => setSpeaking(false)
      window.speechSynthesis.speak(utterance)
    },
    [lang, ttsSupported]
  )

  useEffect(() => {
    const idRef = sessionIdRef
    return () => {
      manualStopRef.current = true
      idRef.current += 1
      try {
        recognitionRef.current?.abort()
      } catch {
        // ignore
      }
      stopAudioMeter()
      if (ttsSupported) window.speechSynthesis.cancel()
    }
  }, [ttsSupported, stopAudioMeter])

  return {
    supported,
    ttsSupported,
    listening,
    interim,
    detectedLang,
    error,
    speaking,
    audioLevel,
    start,
    stop,
    toggle,
    speak,
    stopSpeaking,
  }
}
