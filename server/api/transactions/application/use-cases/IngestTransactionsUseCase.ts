import type { IMerchantRepository } from '../../domain/repositories/IMerchantRepository'
import type { ITransactionRepository } from '../../domain/repositories/ITransactionRepository'
import { Transaction } from '../../domain/entities/Transaction.entity'
import type { CategoryRulesEngine } from '../../infrastructure/rules-engine/CategoryRulesEngine'
import { MerchantExtractor } from '../../infrastructure/sanitization/MerchantExtractor'
import type { XmlParserService } from '../../infrastructure/xml/XmlParserService'
import type { IngestResultDTO } from '../dtos/IngestResultDTO'
import type { TransactionDTO } from '../dtos/TransactionDTO'

export interface IngestTransactionsRequest {
  xmlString: string
}

export class IngestTransactionsUseCase {
  constructor(
    private readonly xmlParser: XmlParserService,
    private readonly transactionRepo: ITransactionRepository,
    private readonly merchantRepo: IMerchantRepository,
    private readonly rulesEngine: CategoryRulesEngine
  ) {}

  async execute(request: IngestTransactionsRequest): Promise<IngestResultDTO> {
    const { xmlString } = request
    const errors: string[] = []
    const processedTransactions: TransactionDTO[] = []
    let failed = 0

    const rawTransactions = this.xmlParser.parse(xmlString)

    for (const raw of rawTransactions) {
      try {
        const transaction = Transaction.create(raw)
        const merchantName = MerchantExtractor.extract(raw.description)
        const category = this.rulesEngine.categorize(raw.description)
        if (category) {
          transaction.assignCategory(category)
        } else {
          transaction.assignCategory('Uncategorized')
        }

        const merchant = await this.merchantRepo.findOrCreate(merchantName)
        transaction.assignMerchant(merchant.id!, merchant.name)

        const saved = await this.transactionRepo.save(transaction)
        processedTransactions.push(saved.toDTO())
      } catch (error) {
        failed++
        const errorMsg = `[txn: ${raw.txn_id}] ${error instanceof Error ? error.message : 'Unknown error'}`
        errors.push(errorMsg)
        console.error(`[IngestUseCase] Error:`, errorMsg)
      }
    }

    return {
      success: failed === 0,
      processed: processedTransactions.length,
      failed,
      errors,
      transactions: processedTransactions
    }
  }
}
