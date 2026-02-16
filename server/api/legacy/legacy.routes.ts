import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import express from 'express'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const router = express.Router()

const XML_PATH = path.join(
  __dirname,
  '..',
  'transactions',
  'infrastructure',
  'xml',
  'sample-transactions.xml'
)

/**
 * GET /api/v1/legacy/transactions
 */
router.get('/transactions', (_req, res) => {
  if (!fs.existsSync(XML_PATH)) {
    res.status(503).json({
      success: false,
      error: 'Legacy XML source not available',
      timestamp: new Date().toISOString()
    })
    return
  }

  const xml = fs.readFileSync(XML_PATH, 'utf-8')

  res.set('Content-Type', 'application/xml')
  res.send(xml)
})

export default router
