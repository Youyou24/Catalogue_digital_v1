import { Metadata } from 'next'
import ModifierProduitClient from './ModifierProduitClient'

interface PageParams {
  id: string
}

export const metadata: Metadata = {
  title: 'Modifier un produit',
  description: 'Modifiez les détails du produit',
}

export default async function ModifierProduitPage({ params }: { params: Promise<PageParams> }) {
  const { id } = await params
  return <ModifierProduitClient id={id} />
}
