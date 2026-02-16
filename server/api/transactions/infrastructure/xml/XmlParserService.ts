import { XMLParser } from 'fast-xml-parser'

import type { RawTransactionInput } from '../../domain/entities/Transaction.entity'

export class XmlParseError extends Error {
  constructor(message: string, public readonly rawXml?: string) {
    super(message)
    this.name = 'XmlParseError'
  }
}

export class XmlParserService {
  private readonly parser: XMLParser

  constructor() {
    this.parser = new XMLParser({
      ignoreAttributes: true,
      trimValues: true,
      parseTagValue: false,
      isArray: (tagName) => tagName === 'transaction'
    })
  }

  /**
   * Parsea un string XML y retorna un array de transacciones crudas.
   * Lanza XmlParseError si el XML es inválido o no tiene la estructura esperada.
   */
  parse(xmlString: string): RawTransactionInput[] {
    if (!xmlString || xmlString.trim().length === 0) {
      throw new XmlParseError('XML input is empty')
    }

    try {
      const parsed = this.parser.parse(xmlString)

      if (!parsed.transactions || !parsed.transactions.transaction) {
        throw new XmlParseError('XML does not contain <transactions><transaction> structure', xmlString)
      }

      const transactions = parsed.transactions.transaction
      const txnArray = Array.isArray(transactions) ? transactions : [transactions]

      return txnArray.map((txn: Record<string, unknown>, index: number) => {
        this.validateRawTransaction(txn, index)
        return {
          txn_id: String(txn.txn_id),
          description: String(txn.description),
          amount: String(txn.amount),
          currency: String(txn.currency),
          date: String(txn.date)
        }
      })
    } catch (error) {
      if (error instanceof XmlParseError) throw error
      throw new XmlParseError(
        `Failed to parse XML: ${error instanceof Error ? error.message : 'Unknown error'}`,
        xmlString
      )
    }
  }

  /**
   * Valida que un objeto de transacción cruda tenga todos los campos requeridos
   */
  private validateRawTransaction(txn: Record<string, unknown>, index: number): void {
    const required = ['txn_id', 'description', 'amount', 'currency', 'date']
    const missing = required.filter((field) => txn[field] === undefined || txn[field] === null)

    if (missing.length > 0) {
      throw new XmlParseError(
        `Transaction at index ${index} is missing required fields: ${missing.join(', ')}`
      )
    }
  }
}
