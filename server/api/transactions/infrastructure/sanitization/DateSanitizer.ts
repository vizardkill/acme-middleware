export class DateSanitizer {
  private static readonly MONTH_MAP: Record<string, number> = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
  }

  /** Normaliza un string de fecha a Date UTC */
  static normalize(raw: string): Date {
    const trimmed = raw.trim()

    // Format: YYYY/MM/DD
    const slashMatch = trimmed.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/)
    if (slashMatch) {
      return new Date(Date.UTC(Number(slashMatch[1]), Number(slashMatch[2]) - 1, Number(slashMatch[3])))
    }

    // Format: YYYY-MM-DD
    const dashMatch = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/)
    if (dashMatch) {
      return new Date(Date.UTC(Number(dashMatch[1]), Number(dashMatch[2]) - 1, Number(dashMatch[3])))
    }

    // Format: MMM DD, YYYY
    const namedMatch = trimmed.match(/^([A-Za-z]{3})\s+(\d{1,2}),?\s+(\d{4})$/)
    if (namedMatch) {
      const month = DateSanitizer.MONTH_MAP[namedMatch[1].toLowerCase()]
      if (month !== undefined) {
        return new Date(Date.UTC(Number(namedMatch[3]), month, Number(namedMatch[2])))
      }
    }

    throw new Error(`Unsupported date format: "${raw}". Supported: YYYY/MM/DD, YYYY-MM-DD, MMM DD YYYY`)
  }
}
