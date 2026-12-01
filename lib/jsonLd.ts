const LINE_SEP = new RegExp(String.fromCharCode(0x2028), 'g')
const PARA_SEP = new RegExp(String.fromCharCode(0x2029), 'g')

/**
 * Serialize a JSON-LD object for embedding in a <script type="application/ld+json"> tag.
 * Escapes characters that could break out of the script element (`<`, `>`, `&`)
 * and the JS line separators U+2028 / U+2029.
 */
export function jsonLdString(data: unknown): string {
  return (JSON.stringify(data) ?? 'null')
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(LINE_SEP, '\\u2028')
    .replace(PARA_SEP, '\\u2029')
}
