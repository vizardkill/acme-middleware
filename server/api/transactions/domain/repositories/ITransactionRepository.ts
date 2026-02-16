import type { Transaction } from '../entities/Transaction.entity'

export interface TransactionFilter {
  category?: string
}

export interface ITransactionRepository {
  save(transaction: Transaction): Promise<Transaction>
  saveMany(transactions: Transaction[]): Promise<number>
  findAll(filter?: TransactionFilter): Promise<Transaction[]>
  findByTxnId(txnId: string): Promise<Transaction | null>
  getDistinctCategories(): Promise<string[]>
}
