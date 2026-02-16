export class Amount {
  private readonly _value: number
  private readonly _rawValue: string

  private constructor(rawValue: string) {
    this._rawValue = rawValue.trim()
    this._value = this.sanitize(this._rawValue)
    this.validate()
  }

  static create(rawValue: string): Amount {
    return new Amount(rawValue)
  }

  /**
   * Elimina símbolos de moneda y caracteres no numéricos.
   * Maneja separadores de miles y punto decimal.
   */
  private sanitize(raw: string): number {
    let cleaned = raw.replace(/[$€£¥\s]/g, '')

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

    return parseFloat(cleaned)
  }

  private validate(): void {
    if (isNaN(this._value)) {
      throw new Error(`Invalid amount: "${this._rawValue}" cannot be parsed to a number`)
    }
    if (!isFinite(this._value)) {
      throw new Error(`Invalid amount: "${this._rawValue}" is not a finite number`)
    }
    if (this._value < 0) {
      throw new Error(`Invalid amount: "${this._rawValue}" is negative`)
    }
  }

  get value(): number {
    return this._value
  }

  get rawValue(): string {
    return this._rawValue
  }

  equals(other: Amount): boolean {
    return this._value === other._value
  }

  toString(): string {
    return this._value.toFixed(2)
  }
}
