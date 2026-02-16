import type { Request, Response } from 'express'

import type { GetCategoriesUseCase } from '../../application/use-cases/GetCategoriesUseCase'
import type { GetTransactionsUseCase } from '../../application/use-cases/GetTransactionsUseCase'
import type { IngestTransactionsUseCase } from '../../application/use-cases/IngestTransactionsUseCase'

export class TransactionsController {
  constructor(
    private readonly getTransactionsUseCase: GetTransactionsUseCase,
    private readonly getCategoriesUseCase: GetCategoriesUseCase,
    private readonly ingestTransactionsUseCase: IngestTransactionsUseCase
  ) {}

  /** GET /api/v1/transactions?category=eCommerce */
  getTransactions = async (req: Request, res: Response): Promise<void> => {
    try {
      const category = req.query.category as string | undefined
      const result = await this.getTransactionsUseCase.execute({ category })
      res.status(200).json(result)
    } catch (error) {
      this.handleError(res, error as Error)
    }
  }

  /** GET /api/v1/transactions/categories */
  getCategories = async (_req: Request, res: Response): Promise<void> => {
    try {
      const result = await this.getCategoriesUseCase.execute()
      res.status(200).json(result)
    } catch (error) {
      this.handleError(res, error as Error)
    }
  }

  /** POST /api/v1/transactions/ingest */
  ingest = async (req: Request, res: Response): Promise<void> => {
    try {
      const xmlString = typeof req.body === 'string' ? req.body : JSON.stringify(req.body)
      const result = await this.ingestTransactionsUseCase.execute({ xmlString })

      const statusCode = result.failed > 0 ? 207 : 201
      res.status(statusCode).json(result)
    } catch (error) {
      this.handleError(res, error as Error)
    }
  }

  private handleError(res: Response, error: Error): void {
    console.error('[TransactionsController] Error:', error.message)
    res.status(400).json({
      success: false,
      error: error.message || 'An unexpected error occurred',
      timestamp: new Date().toISOString()
    })
  }
}
