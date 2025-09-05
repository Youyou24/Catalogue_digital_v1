export interface CatalogueItem {
  id: number | string
  type: 'produit' | 'gamme'
  name: string
  code?: string
  image?: string | null
}

export interface Section {
  id: string
  title: string
  items: CatalogueItem[]
}

export interface Produit {
  produit_id: number
  name: string
  code: string
  photo: string | null
  actif: boolean
}

export interface Gamme {
  gamme_id: number
  name: string
  logo: string | null
  actif: boolean
}

export interface CatalogueHeader {
  catalogue_header_id: number
  name: string
  langage_id: number
  ordre: number | null
  langage: { name: string; code: string }
  catalogue_details: CatalogueDetail[]
}

export interface CatalogueDetail {
  catalogue_detail_id: number
  catalogue_header_id: number
  produit_id: number | null
  gamme_id: number | null
  ordre: number | null
  produit?: { name: string; code: string; photo: string | null }
  gamme?: { name: string; logo: string | null }
}

export interface Langage {
  langage_id: number
  name: string
  code: string
}
