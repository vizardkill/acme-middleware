import type { Merchant } from '../entities/Merchant.entity'

export interface IMerchantRepository {
  findOrCreate(name: string): Promise<Merchant>
  findByName(name: string): Promise<Merchant | null>
  findAll(): Promise<Merchant[]>
}
