import type { PrismaClient } from '@prisma/client'

import { Merchant } from '../../domain/entities/Merchant.entity'
import type { IMerchantRepository } from '../../domain/repositories/IMerchantRepository'

export class PrismaMerchantRepository implements IMerchantRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findOrCreate(name: string): Promise<Merchant> {
    const record = await this.prisma.merchant.upsert({
      where: { name },
      update: {},
      create: { name }
    })

    return Merchant.fromPersistence(record)
  }

  async findByName(name: string): Promise<Merchant | null> {
    const record = await this.prisma.merchant.findUnique({
      where: { name }
    })

    return record ? Merchant.fromPersistence(record) : null
  }

  async findAll(): Promise<Merchant[]> {
    const records = await this.prisma.merchant.findMany({
      orderBy: { name: 'asc' }
    })

    return records.map((r) => Merchant.fromPersistence(r))
  }
}
