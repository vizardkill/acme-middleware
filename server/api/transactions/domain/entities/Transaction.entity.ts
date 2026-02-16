import { Amount } from '../value-objects/Amount.vo'
import { Currency } from '../value-objects/Currency.vo'
import { TransactionDate } from '../value-objects/TransactionDate.vo'
import { TransactionId } from '../value-objects/TransactionId.vo'

export interface TransactionProps {
  id?: number
  txnId: TransactionId
  description: string
  amount: Amount
  currency: Currency
  date: TransactionDate
  category?: string | null
  merchantId?: number
  merchantName?: string
}

export interface RawTransactionInput {
  txn_id: string
  description: string
  amount: string
  currency: string
  date: string
}

export class Transaction {
  private readonly _id?: number
  private readonly _txnId: TransactionId
  private readonly _description: string
  private readonly _amount: Amount
  private readonly _currency: Currency
  private readonly _date: TransactionDate
  private _category: string | null
  private _merchantId?: number
  private _merchantName?: string

  private constructor(props: TransactionProps) {
    this._id = props.id
    this._txnId = props.txnId
    this._description = props.description
    this._amount = props.amount
    this._currency = props.currency
    this._date = props.date
    this._category = props.category ?? null
    this._merchantId = props.merchantId
    this._merchantName = props.merchantName
    this.validate()
  }

  static create(raw: RawTransactionInput): Transaction {
    return new Transaction({
      txnId: TransactionId.create(raw.txn_id),
      description: raw.description?.trim() || '',
      amount: Amount.create(String(raw.amount)),
      currency: Currency.create(raw.currency),
      date: TransactionDate.create(raw.date)
    })
  }

  static fromPersistence(data: {
    id: number
    txnId: string
    description: string
    amount: number | string
    rawAmount: string
    currency: string
    date: Date | string
    category: string | null
    merchantId: number
    merchant?: { id: number; name: string }
  }): Transaction {
    return new Transaction({
      id: data.id,
      txnId: TransactionId.create(data.txnId),
      description: data.description,
      amount: Amount.create(data.rawAmount),
      currency: Currency.create(data.currency),
      date: TransactionDate.create(
        data.date instanceof Date ? data.date.toISOString().split('T')[0] : String(data.date).split('T')[0]
      ),
      category: data.category,
      merchantId: data.merchantId,
      merchantName: data.merchant?.name
    })
  }

  private validate(): void {
    if (!this._description || this._description.length === 0) {
      throw new Error('Transaction description cannot be empty')
    }
  }

  assignCategory(category: string): void {
    this._category = category
  }

  assignMerchant(merchantId: number, merchantName?: string): void {
    this._merchantId = merchantId
    this._merchantName = merchantName
  }

  toDTO() {
    return {
      id: this._id,
      txnId: this._txnId.value,
      description: this._description,
      amount: this._amount.value,
      rawAmount: this._amount.rawValue,
      currency: this._currency.value,
      date: this._date.toISOString(),
      category: this._category ?? 'Uncategorized',
      merchantId: this._merchantId,
      merchant: this._merchantName
        ? { id: this._merchantId, name: this._merchantName }
        : undefined
    }
  }

  get id(): number | undefined { return this._id }
  get txnId(): TransactionId { return this._txnId }
  get description(): string { return this._description }
  get amount(): Amount { return this._amount }
  get currency(): Currency { return this._currency }
  get date(): TransactionDate { return this._date }
  get category(): string | null { return this._category }
  get merchantId(): number | undefined { return this._merchantId }
}
