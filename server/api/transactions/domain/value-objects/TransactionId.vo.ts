export class TransactionId {
  private readonly _value: string

  private constructor(value: string) {
    this._value = value.trim()
    this.validate()
  }

  static create(value: string): TransactionId {
    return new TransactionId(value)
  }

  private validate(): void {
    if (!this._value || this._value.length === 0) {
      throw new Error('TransactionId cannot be empty')
    }
  }

  equals(other: TransactionId): boolean {
    return this._value === other._value
  }

  get value(): string {
    return this._value
  }

  toString(): string {
    return this._value
  }
}
