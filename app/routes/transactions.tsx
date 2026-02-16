import type { JSX } from 'react'
import { ArrowUpDown, Database, Filter, ShoppingCart, Utensils, Tag } from 'lucide-react'
import type { LoaderFunctionArgs } from 'react-router'
import { data, useLoaderData, useSearchParams, useNavigate } from 'react-router'

import { Badge } from '@components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@components/ui/table'

interface TransactionDTO {
  id?: number
  txnId: string
  description: string
  amount: number
  rawAmount: string
  currency: string
  date: string
  category: string
  merchant?: { id?: number; name: string }
}

interface LoaderData {
  transactions: TransactionDTO[]
  categories: string[]
  selectedCategory: string | null
  stats: {
    total: number
    totalAmount: number
    byCategory: Record<string, number>
  }
}


export async function loader({ request }: LoaderFunctionArgs) {
  const url = new URL(request.url)
  const selectedCategory = url.searchParams.get('category') || null

  const baseUrl = `${url.origin}/api/v1/transactions`

  const txnUrl = selectedCategory
    ? `${baseUrl}?category=${encodeURIComponent(selectedCategory)}`
    : baseUrl

  const [txnResponse, catResponse] = await Promise.all([
    fetch(txnUrl),
    fetch(`${baseUrl}/categories`)
  ])

  if (!txnResponse.ok) {
    throw new Error(`Failed to fetch transactions: ${txnResponse.status}`)
  }
  if (!catResponse.ok) {
    throw new Error(`Failed to fetch categories: ${catResponse.status}`)
  }

  const txResult = await txnResponse.json() as { data: TransactionDTO[] }
  const catResult = await catResponse.json() as { data: string[] }

  const stats = {
    total: txResult.data.length,
    totalAmount: txResult.data.reduce((sum: number, tx: TransactionDTO) => sum + tx.amount, 0),
    byCategory: txResult.data.reduce(
      (acc: Record<string, number>, tx: TransactionDTO) => {
        acc[tx.category] = (acc[tx.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>
    )
  }

  return data({ transactions: txResult.data, categories: catResult.data, selectedCategory, stats })
}

function getCategoryVariant(category: string) {
  const lower = category.toLowerCase()
  if (lower === 'ecommerce') return 'ecommerce' as const
  if (lower.includes('transport') || lower.includes('food')) return 'transport' as const
  if (lower.includes('entertainment')) return 'entertainment' as const
  if (lower.includes('payment')) return 'payment' as const
  return 'uncategorized' as const
}

function getCategoryIcon(category: string) {
  const lower = category.toLowerCase()
  if (lower === 'ecommerce') return <ShoppingCart className="mr-1 h-3 w-3" />
  if (lower.includes('transport') || lower.includes('food')) return <Utensils className="mr-1 h-3 w-3" />
  return <Tag className="mr-1 h-3 w-3" />
}


function formatAmount(amount: number, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency || 'USD',
    minimumFractionDigits: 2
  }).format(amount)
}


function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export default function TransactionsPage(): JSX.Element {
  const { transactions, categories, selectedCategory, stats } = useLoaderData<typeof loader>() as LoaderData
  const [, setSearchParams] = useSearchParams()
  const navigate = useNavigate()

  const handleCategoryChange = (value: string) => {
    if (value === 'all') {
      setSearchParams({})
    } else {
      setSearchParams({ category: value })
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <Database className="h-8 w-8 text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">
              Legacy Transaction Viewer
            </h1>
            <p className="text-sm text-gray-500">
              Acme Corp — Middleware Integration Dashboard
            </p>
          </div>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Transactions</CardDescription>
            <CardTitle className="text-3xl">{stats.total}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Amount</CardDescription>
            <CardTitle className="text-3xl">{formatAmount(stats.totalAmount, 'USD')}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Categories</CardDescription>
            <CardTitle className="text-3xl">{categories.length}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <ArrowUpDown className="h-5 w-5" />
                Transactions
              </CardTitle>
              <CardDescription>
                {selectedCategory
                  ? `Showing ${transactions.length} transactions in "${selectedCategory}"`
                  : `Showing all ${transactions.length} transactions`}
              </CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <Select
                value={selectedCategory || 'all'}
                onValueChange={handleCategoryChange}
              >
                <SelectTrigger className="w-50">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat} value={cat}>
                      {cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {transactions.length === 0 ? (
            <div className="py-12 text-center">
              <Database className="mx-auto h-12 w-12 text-gray-300" />
              <h3 className="mt-4 text-lg font-medium text-gray-900">No transactions found</h3>
              <p className="mt-2 text-sm text-gray-500">
                {selectedCategory
                  ? 'No transactions match the selected category.'
                  : 'Run the ingest script to load sample data.'}
              </p>
              {selectedCategory && (
                <button
                  onClick={() => navigate('/transactions')}
                  className="mt-4 text-sm text-blue-600 hover:text-blue-800"
                >
                  Clear filter
                </button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-25">Txn ID</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Merchant</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Currency</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Category</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.txnId}>
                    <TableCell className="font-mono text-xs text-gray-500">
                      {tx.txnId}
                    </TableCell>
                    <TableCell className="max-w-50 truncate font-medium">
                      {tx.description}
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {tx.merchant?.name || '—'}
                    </TableCell>
                    <TableCell className="text-right font-mono">
                      {formatAmount(tx.amount, tx.currency)}
                    </TableCell>
                    <TableCell>
                      <span className="rounded bg-gray-100 px-1.5 py-0.5 text-xs font-medium">
                        {tx.currency}
                      </span>
                    </TableCell>
                    <TableCell className="text-gray-600">
                      {formatDate(tx.date)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getCategoryVariant(tx.category)}>
                        {getCategoryIcon(tx.category)}
                        {tx.category}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <div className="mt-6 text-center text-xs text-gray-400">
        Data ingested from Legacy XML API — Sanitized, categorized &amp; stored in PostgreSQL
      </div>
    </div>
  )
}
