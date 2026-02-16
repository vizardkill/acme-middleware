export class AmountSanitizer {
  /** Sanitiza un string de monto y retorna el valor numérico + el original */
  static sanitize(raw: string): { value: number; rawValue: string } {
    const rawValue = String(raw).trim()

    // Strip currency symbols
    let cleaned = rawValue.replace(/[$€£¥\s]/g, '')

    // Handle comma as thousands separator
    if (cleaned.includes(',') && cleaned.includes('.')) {
      cleaned = cleaned.replace(/,/g, '')
    } else if (cleaned.includes(',')) {
      const parts = cleaned.split(',')
      if (parts[parts.length - 1].length === 2) {
        cleaned = cleaned.replace(',', '.')
      } else {
        cleaned = cleaned.replace(/,/g, '')
      }
    }

    const value = parseFloat(cleaned)

    if (isNaN(value) || !isFinite(value)) {
      throw new Error(`Cannot sanitize amount: "${rawValue}"`)
    }

    return { value, rawValue }
  }
}
