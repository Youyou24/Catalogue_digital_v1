"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Printer, Download } from "lucide-react"
import jsPDF from "jspdf"
import html2canvas from "html2canvas"

interface CatalogueItem {
  id: string
  type: "groupe" | "gamme" | "produit"
  data: any
}

interface CataloguePDFExportProps {
  catalogueItems: CatalogueItem[]
  catalogueName: string
  language: string
}

export function CataloguePDFExport({ catalogueItems, catalogueName, language }: CataloguePDFExportProps) {
  const [isExporting, setIsExporting] = useState(false)

  const resolveImageUrl = (src?: string, placeholder: string = "/placeholder.svg") => {
    if (!src || typeof src !== "string") return `${window.location.origin}${placeholder}`
    if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:") || src.startsWith("blob:")) {
      return src
    }
    const cleaned = src.replace(/^public\\/i, "").replace(/^public\//i, "")
    const path = cleaned.startsWith("/") ? cleaned : `/${cleaned}`
    return `${window.location.origin}${path}`
  }

  const getItemImage = (item: CatalogueItem) => {
    const data = item.data as any
    if (item.type === "produit") {
      return resolveImageUrl(data.photo, "/placeholder.svg?height=120&width=120")
    } else if (item.type === "gamme") {
      return resolveImageUrl(data.logo, "/placeholder.svg?height=120&width=120")
    }
    return resolveImageUrl(undefined, "/placeholder.svg?height=120&width=120")
  }

  const getItemName = (item: CatalogueItem) => {
    if (item.type === "groupe") return item.data.groupename
    if (item.type === "gamme") return item.data.name
    return item.data.name
  }

  const getItemVolume = (item: CatalogueItem) => {
    if (item.type === "produit") {
      return item.data.dosage || item.data.colisage || "N/A"
    }
    return ""
  }

  const exportToPDF = async () => {
    setIsExporting(true)
    try {
      // Récupérer le logo de page de garde
      const settingsResponse = await fetch('/api/settings/cover-logo')
      const settings = settingsResponse.ok ? await settingsResponse.json() : {}
      const coverLogo = settings.cover_logo

      const pdf = new jsPDF("p", "mm", "a4")
      const pageWidth = 210
      const pageHeight = 297

      // Ajouter la page de garde si un logo est configuré
      if (coverLogo) {
        try {
          // Créer une image pour le logo
          const logoImg = new Image()
          logoImg.crossOrigin = "anonymous"
          
          await new Promise((resolve, reject) => {
            logoImg.onload = resolve
            logoImg.onerror = reject
            logoImg.src = coverLogo
          })

          // Calculer les dimensions pour centrer le logo
          const maxLogoWidth = 120 // mm
          const maxLogoHeight = 80 // mm
          
          let logoWidth = maxLogoWidth
          let logoHeight = (logoImg.height * maxLogoWidth) / logoImg.width
          
          if (logoHeight > maxLogoHeight) {
            logoHeight = maxLogoHeight
            logoWidth = (logoImg.width * maxLogoHeight) / logoImg.height
          }

          const logoX = (pageWidth - logoWidth) / 2
          const logoY = (pageHeight - logoHeight) / 2

          // Ajouter le logo centré sur la page de garde
          const canvas = document.createElement('canvas')
          const ctx = canvas.getContext('2d')
          canvas.width = logoImg.width
          canvas.height = logoImg.height
          ctx?.drawImage(logoImg, 0, 0)
          
          const logoDataUrl = canvas.toDataURL('image/png')
          pdf.addImage(logoDataUrl, 'PNG', logoX, logoY, logoWidth, logoHeight)
          
          // Ajouter une nouvelle page pour le catalogue
          pdf.addPage()
        } catch (logoError) {
          console.warn("Erreur lors du chargement du logo de page de garde:", logoError)
          // Continuer sans la page de garde
        }
      }

      // Générer le contenu du catalogue
      const element = document.getElementById("catalogue-preview")
      if (!element) return

      // Appliquer des couleurs hex compatibles à html2canvas (évite OKLCH)
      const style = document.createElement('style')
      style.setAttribute('data-h2c-style', 'true')
      style.innerHTML = `
        :root {
          --background: #ffffff !important;
          --foreground: #111827 !important;
          --muted: #f3f4f6 !important;
          --muted-foreground: #6b7280 !important;
          --card: #ffffff !important;
          --card-foreground: #111827 !important;
          --popover: #ffffff !important;
          --popover-foreground: #111827 !important;
          --primary: #0ea5b7 !important;
          --primary-foreground: #ffffff !important;
          --secondary: #e5e7eb !important;
          --secondary-foreground: #111827 !important;
          --accent: #e5e7eb !important;
          --accent-foreground: #111827 !important;
          --destructive: #ef4444 !important;
          --destructive-foreground: #ffffff !important;
          --border: #e5e7eb !important;
          --input: #e5e7eb !important;
          --ring: #0ea5b7 !important;
        }
        body { background: #ffffff !important; color: #111827 !important; }
        .text-gray-900 { color: #111827 !important; }
        .text-gray-600 { color: #4b5563 !important; }
        .text-gray-500 { color: #6b7280 !important; }
        .bg-gray-50 { background-color: #f9fafb !important; }
        .border-gray-200 { border-color: #e5e7eb !important; }
        .bg-white { background-color: #ffffff !important; }
      `
      document.head.appendChild(style)

      const canvas = await html2canvas(element, {
        useCORS: true,
        allowTaint: true,
        logging: false,
        background: "#FFFFFF",
      })

      // Nettoyage
      if (style && style.parentNode) style.parentNode.removeChild(style)

      const imgData = canvas.toDataURL("image/png")
      const imgWidth = pageWidth
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight

      let position = 0

      // Si on a déjà une page de garde, on est sur la page 2
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      pdf.save(`${catalogueName || "catalogue"}.pdf`)
    } catch (error) {
      console.error("Error exporting PDF:", error)
    } finally {
      setIsExporting(false)
    }
  }

  // Group items by type for better organization
  const groupedItems = catalogueItems.reduce(
    (acc, item) => {
      const type = item.type
      if (!acc[type]) acc[type] = []
      acc[type].push(item)
      return acc
    },
    {} as Record<string, CatalogueItem[]>,
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Aperçu du Catalogue</h2>
        <div className="flex space-x-2">
          <Button onClick={exportToPDF} disabled={isExporting} className="bg-[#008ea9] hover:bg-[#007a94]">
            {isExporting ? (
              "Export en cours..."
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                Exporter PDF
              </>
            )}
          </Button>
        </div>
      </div>

      <div id="catalogue-preview" className="bg-white p-8 min-h-[800px]">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{catalogueName}</h1>
          <div className="text-right text-sm text-gray-600 mb-4">{language === "FR" ? "CAPILLAIRE" : "HAIR CARE"}</div>
        </div>

        {/* Sections par gamme, dans l'ordre d'apparition */}
        {catalogueItems
          .filter((it) => it.type === "gamme")
          .map((gammeItem) => {
            const produitsDeGamme = catalogueItems.filter(
              (p) => p.type === "produit" && (p.data as any).gamme_id === (gammeItem.data as any).gamme_id,
            )
            const gData: any = gammeItem.data as any
            const headerLogo = resolveImageUrl(
              gData.logo || gData.images?.[0]?.image?.storage || (produitsDeGamme[0]?.data as any)?.photo || (produitsDeGamme[0]?.data as any)?.images?.[0]?.image?.storage || undefined,
              "/placeholder.svg",
            )
            console.log('Aperçu - logo gamme URL:', headerLogo, 'gamme:', (gammeItem.data as any).name)
            return (
              <div key={gammeItem.id} className="mb-12">
                <div className="flex items-center mb-6">
                  <img src={headerLogo} alt={(gammeItem.data as any).name} className="h-40 w-auto mr-4 object-contain" crossOrigin="anonymous" />
                  <h2 className="text-2xl font-bold text-gray-900">{(gammeItem.data as any).name}</h2>
                </div>

                <div className="flex flex-wrap gap-6 w-full">
                  {produitsDeGamme.map((produitItem) => {
                    const pData: any = produitItem.data as any
                    const pUrl = resolveImageUrl(pData.photo || pData.images?.[0]?.image?.storage, "/placeholder.svg")
                    console.log('Aperçu - photo produit URL:', pUrl, 'produit:', (produitItem.data as any).name)
                    return (
                      <div key={produitItem.id} className="text-center" style={{ minWidth: '200px' }}>
                        <div className="bg-gray-50 rounded-lg p-0 mb-4 flex items-center justify-center" style={{ height: '220px' }}>
                        <img
                          src={pUrl}
                          alt={(produitItem.data as any).name}
                          className="max-w-50 max-h-full object-contain"
                          crossOrigin="anonymous"
                        />
                        </div>
                        <h3 className="font-semibold text-base text-gray-900 mb-2">{(produitItem.data as any).name}</h3>
                        <p className="text-sm text-gray-600">{(produitItem.data as any).dosage || (produitItem.data as any).colisage}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}

        {catalogueItems.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <p>Aucun élément dans le catalogue</p>
          </div>
        )}
      </div>
    </div>
  )
}
