export interface MerchantDTO {
  id?: number
  name: string
}

export interface MerchantListResponseDTO {
  success: boolean
  data: MerchantDTO[]
  count: number
}
