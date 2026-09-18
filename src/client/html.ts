const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ESCAPE_MAP[char] as string)
}

export class SafeString {
  constructor(private readonly value: string) {}
  toString(): string {
    return this.value
  }
}

export function raw(value: string): SafeString {
  return new SafeString(value)
}

export type HtmlValue = string | number | boolean | null | undefined | SafeString | HtmlValue[]

function stringify(value: HtmlValue): string {
  if (value == null || typeof value === 'boolean') return ''
  if (Array.isArray(value)) return value.map(stringify).join('')
  if (value instanceof SafeString) return value.toString()
  return typeof value === 'number' ? String(value) : escapeHtml(value)
}

export function html(strings: TemplateStringsArray, ...values: HtmlValue[]): SafeString {
  let result = strings[0] ?? ''
  values.forEach((value, i) => {
    result += stringify(value) + (strings[i + 1] ?? '')
  })
  return new SafeString(result)
}
