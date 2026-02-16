import dotenv from 'dotenv'
import dotenvExpand from 'dotenv-expand'

dotenvExpand.expand(dotenv.config())

const BASE_URL = process.env.API_BASE_URL || 'http://localhost:3000'
const LEGACY_API_URL = process.env.LEGACY_API_URL || `${BASE_URL}/api/v1/legacy/transactions`
const INGEST_URL = `${BASE_URL}/api/v1/transactions/ingest`

async function fetchXmlFromLegacyApi(): Promise<string> {
  console.log(`Fetching from Legacy API: ${LEGACY_API_URL}`)
  const response = await fetch(LEGACY_API_URL)

  if (!response.ok) {
    throw new Error(`Legacy API responded with ${response.status}: ${response.statusText}`)
  }

  const xml = await response.text()
  console.log(`Received XML (${xml.length} bytes)`)
  return xml
}

async function ingestXml(xml: string): Promise<void> {
  console.log(`Posting XML to ingestion endpoint: ${INGEST_URL}`)
  const response = await fetch(INGEST_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/xml' },
    body: xml
  })

  const result = await response.json()

  if (!response.ok && response.status !== 207) {
    throw new Error(`Ingestion failed: ${result.error || response.statusText}`)
  }

  console.log('-'.repeat(50))
  console.log(`Processed: ${result.processed}`)
  console.log(`Failed:    ${result.failed}`)

  if (result.errors?.length > 0) {
    console.log('\nErrors:')
    result.errors.forEach((err: string) => console.log(`  - ${err}`))
  }

  if (result.transactions?.length > 0) {
    console.log('\nIngested Transactions:')
    console.log('-'.repeat(50))
    for (const tx of result.transactions) {
      console.log(`  ${tx.txnId} | ${tx.description.padEnd(25)} | ${String(tx.amount).padStart(10)} ${tx.currency} | ${tx.category.padEnd(18)} | ${tx.merchant?.name || 'N/A'}`)
    }
  }

  console.log('\n' + '-'.repeat(50))
  console.log(`Ingestion complete. ${result.processed} transactions stored in PostgreSQL.\n`)
}

async function main() {
  console.log('\nAcme Middleware - Transaction Ingestion')
  console.log('='.repeat(50))

  const xml = await fetchXmlFromLegacyApi()
  await ingestXml(xml)
}

main().catch((error) => {
  console.error('\nFatal error during ingestion:', error)
  process.exit(1)
})
