import type { ITransactionRepository } from '../../domain/repositories/ITransactionRepository'
import type { TransactionListResponseDTO } from '../dtos/TransactionDTO'

export interface GetTransactionsRequest {
  category?: string
}

export class GetTransactionsUseCase {
  constructor(private readonly transactionRepo: ITransactionRepository) {}

  async execute(request: GetTransactionsRequest): Promise<TransactionListResponseDTO> {
    try {
      const filter = request.category ? { category: request.category } : undefined
      const transactions = await this.transactionRepo.findAll(filter)
      const dtos = transactions.map((tx) => tx.toDTO())

      return {
        success: true,
        data: dtos,
        count: dtos.length
      }
    } catch (error) {
      throw new Error(
        `Failed to get transactions: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }
}
