const { HttpError } = require('./http')

const isRealDate = (y, m, d) => {
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
}

// 형식별 검사. 통과하면 DB 에 넣을 값을, 실패하면 undefined 를 돌려줍니다
const parsers = {
  string: (text, rule) => ([...text].length <= rule.max ? text : undefined),
  int: (text, rule) => {
    if (!/^\d+$/.test(text)) return undefined
    const n = Number(text)
    return n <= (rule.max ?? 2147483647) ? n : undefined
  },
  digits: (text, rule) => (/^\d+$/.test(text) && text.length <= rule.max ? text : undefined),
  // YYYYMMDD
  yyyymmdd: text => {
    const m = /^(\d{4})(\d{2})(\d{2})$/.exec(text)
    return m && isRealDate(+m[1], +m[2], +m[3]) ? text : undefined
  },
  // YYYY-MM-DD 또는 YYYY-MM-DD HH:MM[:SS]
  datetime: text => {
    const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T]([01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?)?$/.exec(text)
    return m && isRealDate(+m[1], +m[2], +m[3]) ? text.replace('T', ' ') : undefined
  },
  email: (text, rule) => (text.length <= rule.max && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ? text : undefined),
  phone: (text, rule) => (text.length <= rule.max && /^\d[\d-]{6,}\d$/.test(text) ? text : undefined)
}

// rules: [{ name, label, type, max, optional }]
function validate(body, rules) {
  const values = {}
  for (const rule of rules) {
    const raw = body?.[rule.name]
    const text = typeof raw === 'string' || typeof raw === 'number' ? String(raw).trim() : ''
    if (text === '') {
      if (rule.optional) continue
      throw new HttpError(400, `${rule.label} 항목을 입력해주세요`)
    }
    const value = parsers[rule.type](text, rule)
    if (value === undefined) {
      throw new HttpError(400, `${rule.label} 형식 또는 길이가 올바르지 않습니다`)
    }
    values[rule.name] = value
  }
  return values
}

module.exports = { validate }
