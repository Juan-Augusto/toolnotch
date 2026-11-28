import { jsonLdString } from '@/lib/jsonLd'

describe('jsonLdString', () => {
  it('round-trips through JSON.parse', () => {
    const data = { '@type': 'Thing', name: 'a "quoted" <b>x</b> & y' }
    expect(JSON.parse(jsonLdString(data))).toEqual(data)
  })

  it('escapes < so </script> cannot close the tag', () => {
    const out = jsonLdString({ name: '</script><script>alert(1)</script>' })
    expect(out).not.toContain('<')
    expect(out).toContain('\\u003c/script')
  })

  it('escapes > and &', () => {
    const out = jsonLdString({ a: '>&' })
    expect(out).not.toMatch(/[>&]/)
  })

  it('escapes U+2028 and U+2029', () => {
    const out = jsonLdString({ a: '\u2028\u2029' })
    expect(out).not.toMatch(/[\u2028\u2029]/)
    expect(JSON.parse(out).a).toBe('\u2028\u2029')
  })

  it('returns "null" for undefined', () => {
    expect(jsonLdString(undefined)).toBe('null')
  })
})
