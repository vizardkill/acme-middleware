import type { ITransactionRepository } from '../../domain/repositories/ITransactionRepository'

export interface CategoriesResponseDTO {
  success: boolean
  data: string[]
  count: number
}

export class GetCategoriesUseCase {
  constructor(private readonly transactionRepo: ITransactionRepository) {}

  async execute(): Promise<CategoriesResponseDTO> {
    try {
      const categories = await this.transactionRepo.getDistinctCategories()

      return {
        success: true,
        data: categories,
        count: categories.length
      }
    } catch (error) {
      throw new Error(
        `Failed to get categories: ${error instanceof Error ? error.message : 'Unknown error'}`
      )
    }
  }
}
