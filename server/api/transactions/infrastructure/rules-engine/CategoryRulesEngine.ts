import type { CategoryRule } from './rules-config'

export class CategoryRulesEngine {
  private readonly rules: CategoryRule[]

  constructor(rules: CategoryRule[]) {
    this.rules = rules
  }

  /**
   * Categoriza basado en la descripción. Match case-insensitive.
   * Retorna la categoría si hay coincidencia, o null si ninguna regla aplica.
   */
  categorize(description: string): string | null {
    if (!description) return null

    const descLower = description.toLowerCase()

    for (const rule of this.rules) {
      const matches = rule.patterns.some((pattern) => descLower.includes(pattern.toLowerCase()))
      if (matches) {
        return rule.category
      }
    }

    return null
  }

  /** Retorna todas las categorías disponibles en las reglas */
  getAvailableCategories(): string[] {
    return [...new Set(this.rules.map((r) => r.category))]
  }
}
