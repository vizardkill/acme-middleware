export interface TransactionDTO {
  id?: number
  txnId: string
  description: string
  amount: number
  rawAmount: string
  currency: string
  date: string
  category: string
  merchant?: {
    id?: number
    name: string
  }
}

export interface TransactionListResponseDTO {
  success: boolean
  data: TransactionDTO[]
  count: number
}
