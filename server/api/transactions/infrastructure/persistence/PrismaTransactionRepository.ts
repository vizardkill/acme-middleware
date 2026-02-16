import type { PrismaClient } from '@prisma/client'

import { Transaction } from '../../domain/entities/Transaction.entity'
import type { ITransactionRepository, TransactionFilter } from '../../domain/repositories/ITransactionRepository'

export class PrismaTransactionRepository implements ITransactionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async save(transaction: Transaction): Promise<Transaction> {
    const dto = transaction.toDTO()

    const record = await this.prisma.legacyTransaction.upsert({
      where: { txnId: dto.txnId },
      update: {
        description: dto.description,
        amount: dto.amount,
        rawAmount: dto.rawAmount,
        currency: dto.currency,
        date: new Date(dto.date),
        category: dto.category,
        merchantId: dto.merchantId!
      },
      create: {
        txnId: dto.txnId,
        description: dto.description,
        amount: dto.amount,
        rawAmount: dto.rawAmount,
        currency: dto.currency,
        date: new Date(dto.date),
        category: dto.category,
        merchantId: dto.merchantId!
      },
      include: {
        merchant: true
      }
    })

    return Transaction.fromPersistence({
      ...record,
      amount: Number(record.amount)
    })
  }

  async saveMany(transactions: Transaction[]): Promise<number> {
    let count = 0
    for (const tx of transactions) {
      await this.save(tx)
      count++
    }
    return count
  }

  async findAll(filter?: TransactionFilter): Promise<Transaction[]> {
    const where: Record<string, unknown> = {}

    if (filter?.category) {
      where.category = filter.category
    }

    const records = await this.prisma.legacyTransaction.findMany({
      where,
      include: { merchant: true },
      orderBy: { date: 'desc' }
    })

    return records.map((r) =>
      Transaction.fromPersistence({
        ...r,
        amount: Number(r.amount)
      })
    )
  }

  async findByTxnId(txnId: string): Promise<Transaction | null> {
    const record = await this.prisma.legacyTransaction.findUnique({
      where: { txnId },
      include: { merchant: true }
    })

    if (!record) return null

    return Transaction.fromPersistence({
      ...record,
      amount: Number(record.amount)
    })
  }

  async getDistinctCategories(): Promise<string[]> {
    const results = await this.prisma.legacyTransaction.groupBy({
      by: ['category'],
      where: { category: { not: null } },
      orderBy: { category: 'asc' }
    })

    return results
      .map((r) => r.category)
      .filter((c): c is string => c !== null)
  }
}
