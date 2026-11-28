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
    .replace(/ /g, '\\u2028')
    .replace(/ /g, '\\u2029')
}
