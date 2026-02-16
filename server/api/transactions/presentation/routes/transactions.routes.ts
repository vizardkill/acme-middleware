import express from 'express'

import { db } from '../../../../../app/db.server'
import { GetCategoriesUseCase } from '../../application/use-cases/GetCategoriesUseCase'
import { GetTransactionsUseCase } from '../../application/use-cases/GetTransactionsUseCase'
import { IngestTransactionsUseCase } from '../../application/use-cases/IngestTransactionsUseCase'
import { PrismaMerchantRepository } from '../../infrastructure/persistence/PrismaMerchantRepository'
import { PrismaTransactionRepository } from '../../infrastructure/persistence/PrismaTransactionRepository'
import { CategoryRulesEngine } from '../../infrastructure/rules-engine/CategoryRulesEngine'
import { CATEGORY_RULES } from '../../infrastructure/rules-engine/rules-config'
import { XmlParserService } from '../../infrastructure/xml/XmlParserService'
import { TransactionsController } from '../controllers/transactions.controller'
import { validateCategoryFilter, validateXmlBody } from '../validators/transactions.validators'

const router = express.Router()

const transactionRepo = new PrismaTransactionRepository(db)
const merchantRepo = new PrismaMerchantRepository(db)
const xmlParser = new XmlParserService()
const rulesEngine = new CategoryRulesEngine(CATEGORY_RULES)

const getTransactionsUseCase = new GetTransactionsUseCase(transactionRepo)
const getCategoriesUseCase = new GetCategoriesUseCase(transactionRepo)
const ingestTransactionsUseCase = new IngestTransactionsUseCase(
  xmlParser,
  transactionRepo,
  merchantRepo,
  rulesEngine
)

const transactionsController = new TransactionsController(
  getTransactionsUseCase,
  getCategoriesUseCase,
  ingestTransactionsUseCase
)


router.get('/', validateCategoryFilter, transactionsController.getTransactions)
router.get('/categories', transactionsController.getCategories)
router.post('/ingest', validateXmlBody, transactionsController.ingest)

export default router
