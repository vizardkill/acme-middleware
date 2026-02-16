// Formatos soportados: YYYY/MM/DD, YYYY-MM-DD, MMM DD YYYY
export class TransactionDate {
  private readonly _value: Date
  private readonly _rawValue: string

  private static readonly MONTH_MAP: Record<string, number> = {
    jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
    jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11
  }

  private constructor(rawValue: string) {
    this._rawValue = rawValue.trim()
    this._value = this.normalize(this._rawValue)
    this.validate()
  }

  static create(rawValue: string): TransactionDate {
    return new TransactionDate(rawValue)
  }

  /** Detecta el formato y convierte a Date UTC */
  private normalize(raw: string): Date {
    // Format: YYYY/MM/DD
    const slashFormat = raw.match(/^(\d{4})\/(\d{2})\/(\d{2})$/)
    if (slashFormat) {
      return new Date(Date.UTC(Number(slashFormat[1]), Number(slashFormat[2]) - 1, Number(slashFormat[3])))
    }

    // Format: YYYY-MM-DD
    const dashFormat = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/)
    if (dashFormat) {
      return new Date(Date.UTC(Number(dashFormat[1]), Number(dashFormat[2]) - 1, Number(dashFormat[3])))
    }

    // Format: MMM DD, YYYY (e.g., "Oct 02, 2023")
    const namedFormat = raw.match(/^([A-Za-z]{3})\s+(\d{1,2}),?\s+(\d{4})$/)
    if (namedFormat) {
      const month = TransactionDate.MONTH_MAP[namedFormat[1].toLowerCase()]
      if (month !== undefined) {
        return new Date(Date.UTC(Number(namedFormat[3]), month, Number(namedFormat[2])))
      }
    }

    throw new Error(`Unsupported date format: "${raw}". Supported: YYYY/MM/DD, YYYY-MM-DD, MMM DD, YYYY`)
  }

  private validate(): void {
    if (isNaN(this._value.getTime())) {
      throw new Error(`Invalid date: "${this._rawValue}" produced an invalid Date`)
    }
  }

  get value(): Date {
    return this._value
  }

  get rawValue(): string {
    return this._rawValue
  }

  toISOString(): string {
    return this._value.toISOString()
  }

  equals(other: TransactionDate): boolean {
    return this._value.getTime() === other._value.getTime()
  }

  toString(): string {
    return this.toISOString()
  }
}
