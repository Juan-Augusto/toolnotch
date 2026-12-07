import { jsonLdString } from '@/lib/jsonLd'

const LS = String.fromCharCode(0x2028)
const PS = String.fromCharCode(0x2029)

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
    expect(out).not.toContain('>')
    expect(out).not.toContain('&')
  })

  it('escapes U+2028 and U+2029', () => {
    const out = jsonLdString({ a: LS + PS })
    expect(out).not.toContain(LS)
    expect(out).not.toContain(PS)
    expect(JSON.parse(out).a).toBe(LS + PS)
  })

  it('returns "null" for undefined', () => {
    expect(jsonLdString(undefined)).toBe('null')
  })
})
