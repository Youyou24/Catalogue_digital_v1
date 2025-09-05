"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Printer, Eye, ArrowLeft } from "lucide-react"
import { CataloguePDFExport } from "@/components/catalogue-pdf-export"

interface CatalogueItem {
  id: string
  type: "groupe" | "gamme" | "produit"
  data: any
}

export default function CatalogueDetailPage() {
  const params = useParams()
  const router = useRouter()
  const searchParams = useSearchParams()
  const [loading, setLoading] = useState(true)
  const [catalogueName, setCatalogueName] = useState("")
  const [language, setLanguage] = useState("FR")
  const [items, setItems] = useState<CatalogueItem[]>([])

  useEffect(() => {
    const id = params?.id as string
    if (!id) return
    const load = async () => {
      setLoading(true)
      try {
        const resp = await fetch(`/api/catalogue-builder?catalogueId=${id}`)
        const data = await resp.json()
        setCatalogueName(data?.name || "Catalogue")
        setLanguage(data?.langage?.code || "FR")
        const built: CatalogueItem[] = []
        const details = (data?.catalogue_details || []).sort((a: any, b: any) => (a.ordre ?? 0) - (b.ordre ?? 0))
        const seenGammes = new Set<number>()
        const seenProduits = new Set<number>()
        // Helper to append a section for a gamme with its products in order
        const appendGammeSection = (g: any, anchorDetailId: number) => {
          if (seenGammes.has(g.gamme_id)) return
          built.push({ id: `gamme-${g.gamme_id}-${anchorDetailId}`, type: "gamme", data: g })
          seenGammes.add(g.gamme_id)
          const produits = Array.isArray(g.produits) ? g.produits : []
          for (const p of produits) {
            if (seenProduits.has(p.produit_id)) continue
            built.push({ id: `produit-${p.produit_id}-${anchorDetailId}`, type: "produit", data: p })
            seenProduits.add(p.produit_id)
          }
        }
        for (const d of details) {
          if (d.gamme) {
            appendGammeSection(d.gamme, d.catalogue_detail_id)
          } else if (d.produit) {
            const g = d.produit.gamme
            if (g) {
              // Ensure the gamme section exists first
              if (!seenGammes.has(g.gamme_id)) {
                built.push({ id: `gamme-${g.gamme_id}-${d.catalogue_detail_id}`, type: "gamme", data: g })
                seenGammes.add(g.gamme_id)
              }
              if (!seenProduits.has(d.produit.produit_id)) {
                built.push({ id: `produit-${d.produit.produit_id}-${d.catalogue_detail_id}`, type: "produit", data: d.produit })
                seenProduits.add(d.produit.produit_id)
              }
            } else {
              // Orphan product without gamme info
              if (!seenProduits.has(d.produit.produit_id)) {
                built.push({ id: `produit-${d.produit.produit_id}-${d.catalogue_detail_id}`, type: "produit", data: d.produit })
                seenProduits.add(d.produit.produit_id)
              }
            }
          }
        }
        setItems(built)
        try {
          console.log('Catalogue chargé:', { name: data?.name, detailsCount: details.length })
          console.log('Items construits (aperçu):', built.slice(0, 10))
        } catch {}
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [params?.id])

  // Déclenchement auto de l'impression via paramètre print=1 (ouvre la boîte d'impression du navigateur)
  useEffect(() => {
    const shouldPrint = searchParams.get("print") === "1"
    if (!shouldPrint) return
    // Petite attente pour être sûr que le DOM est rendu
    const t = setTimeout(() => {
      window.print()
    }, 800)
    return () => clearTimeout(t)
  }, [searchParams, items])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <h1 className="text-2xl font-semibold">{catalogueName}</h1>
          <Badge variant="outline">{language}</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => router.refresh()}>
            <Eye className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
          <Button className="bg-[#008ea9] hover:bg-[#007a94]" onClick={() => window.print()}>
            <Printer className="h-4 w-4 mr-2" />
            Imprimer PDF
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Aperçu</CardTitle>
        </CardHeader>
        <CardContent>
          {!loading && (
            <CataloguePDFExport catalogueItems={items} catalogueName={catalogueName} language={language} />
          )}
          {loading && <div className="text-sm text-gray-500">Chargement du catalogue…</div>}
        </CardContent>
      </Card>
    </div>
  )
}
