import type { TransactionDTO } from './TransactionDTO'

export interface IngestResultDTO {
  success: boolean
  processed: number
  failed: number
  errors: string[]
  transactions: TransactionDTO[]
}
