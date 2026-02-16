export interface MerchantProps {
  id?: number
  name: string
}

export class Merchant {
  private readonly _id?: number
  private readonly _name: string

  private constructor(props: MerchantProps) {
    this._name = props.name
    this._id = props.id
    this.validate()
  }

  static create(name: string): Merchant {
    return new Merchant({ name: name.trim() })
  }

  static fromPersistence(data: { id: number; name: string }): Merchant {
    return new Merchant({ id: data.id, name: data.name })
  }

  private validate(): void {
    if (!this._name || this._name.trim().length === 0) {
      throw new Error('Merchant name cannot be empty')
    }
    if (this._name.length > 200) {
      throw new Error('Merchant name cannot exceed 200 characters')
    }
  }

  toDTO() {
    return {
      id: this._id,
      name: this._name
    }
  }

  get id(): number | undefined {
    return this._id
  }

  get name(): string {
    return this._name
  }
}
