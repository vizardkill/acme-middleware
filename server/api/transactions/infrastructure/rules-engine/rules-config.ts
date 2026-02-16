export interface CategoryRule {
  patterns: string[]
  category: string
}

export const CATEGORY_RULES: CategoryRule[] = [
  {
    patterns: ['AMZN', 'EBAY'],
    category: 'eCommerce'
  },
  {
    patterns: ['Starbucks', 'Uber'],
    category: 'Transport & Food'
  }
]
