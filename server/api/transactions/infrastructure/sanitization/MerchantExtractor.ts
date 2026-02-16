// Aliases de comerciantes conocidos (extendible sin modificar lógica)
const MERCHANT_ALIASES: Record<string, string> = {
  AMZN: 'Amazon',
  AMAZON: 'Amazon',
  PAYPAL: 'PayPal',
  STARBUCKS: 'Starbucks',
  UBER: 'Uber',
  EBAY: 'eBay',
  LYFT: 'Lyft',
  NETFLIX: 'Netflix',
  SPOTIFY: 'Spotify',
  APPLE: 'Apple'
}

export class MerchantExtractor {
  /** Extrae y normaliza el nombre del comerciante desde una descripción */
  static extract(description: string): string {
    const trimmed = description.trim()

    if (!trimmed) return 'Unknown'

    let cleaned = trimmed
      .replace(/\s*\*\S*/g, '')
      .replace(/\s*#\S*/g, '')
      .replace(/\s+Store\s+\d+/gi, '')
      .replace(/\s+Mktp\s+\w+/gi, '')
      .replace(/\s+\d+$/g, '')
      .trim()

    const descUpper = trimmed.toUpperCase()
    for (const [key, value] of Object.entries(MERCHANT_ALIASES)) {
      if (descUpper.includes(key.toUpperCase())) {
        return value
      }
    }

    const firstWord = cleaned.split(/\s+/)[0] || trimmed.split(/\s+/)[0]
    return firstWord.charAt(0).toUpperCase() + firstWord.slice(1).toLowerCase()
  }
}
