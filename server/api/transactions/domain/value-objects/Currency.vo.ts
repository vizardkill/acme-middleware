export class Currency {
  private readonly _value: string

  private static readonly VALID_CODES = new Set([
    'USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF', 'CNY',
    'BRL', 'ARS', 'MXN', 'CLP', 'COP', 'PEN', 'UYU', 'INR',
    'KRW', 'SEK', 'NOK', 'DKK', 'NZD', 'SGD', 'HKD', 'TWD'
  ])

  private constructor(value: string) {
    this._value = value.trim().toUpperCase()
    this.validate()
  }

  static create(value: string): Currency {
    return new Currency(value)
  }

  private validate(): void {
    if (!this._value || this._value.length === 0) {
      throw new Error('Currency code cannot be empty')
    }
    if (!Currency.VALID_CODES.has(this._value)) {
      throw new Error(`Invalid currency code: "${this._value}". Expected ISO 4217 code.`)
    }
  }

  get value(): string {
    return this._value
  }

  equals(other: Currency): boolean {
    return this._value === other._value
  }

  toString(): string {
    return this._value
  }
}
