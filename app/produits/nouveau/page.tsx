"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Package, Plus, Trash2, Languages } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ImageUpload } from "@/components/image-upload"

type Language = {
  langage_id: number
  name: string
  code: string
}

type Translation = {
  langage_id: number
  designation: string
  langage: Language
}

interface Gamme {
  gamme_id: number
  name: string
}

interface Groupe {
  groupe_id: number
  groupename: string
}

interface Image {
  image_id: number
  name: string
  storage: string
}

export default function NouveauProduitPage() {
  const router = useRouter()
  const { toast } = useToast()

  // États du formulaire principal
  const [name, setName] = useState("")
  const [code, setCode] = useState("")
  const [colisage, setColisage] = useState("")
  const [dosage, setDosage] = useState("")
  const [selectedGammeId, setSelectedGammeId] = useState<number | "">("")
  const [selectedGroupeId, setSelectedGroupeId] = useState<number | "">("")
  const [actif, setActif] = useState(true)
  const [ordre, setOrdre] = useState<number | "">("")
  const [selectedImageIds, setSelectedImageIds] = useState<number[]>([])
  const [images, setImages] = useState<Image[]>([])
  const [showImageUpload, setShowImageUpload] = useState(false)

  // États pour les traductions
  const [languages, setLanguages] = useState<Language[]>([])
  const [translations, setTranslations] = useState<Translation[]>([])
  const [showTranslations, setShowTranslations] = useState(true)

  const [gammes, setGammes] = useState<Gamme[]>([])
  const [groupes, setGroupes] = useState<Groupe[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Fetch gammes, groupes, images et langues
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [gammesResponse, groupesResponse, imagesResponse, languagesResponse] = await Promise.all([
          fetch('/api/gammes').then(res => res.json()),
          fetch('/api/groupes').then(res => res.json()),
          fetch('/api/images').then(res => res.json()),
          fetch('/api/languages').then(res => res.json())
        ])
        
        setGammes(gammesResponse.filter((g: any) => g.actif))
        setGroupes(groupesResponse.filter((g: any) => g.actif))
        setImages(imagesResponse)
        setLanguages(languagesResponse)
        
        // Initialiser les traductions avec les langues disponibles
        if (languagesResponse) {
          setTranslations(languagesResponse.map((lang: Language) => ({
            langage_id: lang.langage_id,
            designation: "",
            langage: lang
          })))
        }
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error)
        toast({
          title: "Erreur",
          description: "Impossible de charger les données nécessaires",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [toast])

  const handleTranslationChange = (langageId: number, value: string) => {
    setTranslations(prev => 
      prev.map(t => 
        t.langage_id === langageId 
          ? { ...t, designation: value }
          : t
      )
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!name || !code) {
      toast({
        title: "Erreur",
        description: "Le nom et le code du produit sont obligatoires",
        variant: "destructive",
      })
      return
    }

    // Valider que toutes les traductions sont renseignées
    const missing = translations.filter(t => !t.designation || t.designation.trim() === "").map(t => t.langage?.code || t.langage_id)
    if (missing.length > 0) {
      toast({
        title: "Traductions manquantes",
        description: "Veuillez renseigner le nom du produit dans toutes les langues",
        variant: "destructive",
      })
      return
    }

    try {
      // Créer d'abord le produit
      const response = await fetch('/api/produits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name,
          code,
          colisage: colisage || null,
          dosage: dosage || null,
          gamme_id: selectedGammeId || null,
          groupe_id: selectedGroupeId || null,
          actif,
          ordre: ordre || null,
          // image_id supprimé: on associe plusieurs images après création
          translations: translations.map(t => ({
            langage_id: t.langage_id,
            designation: t.designation
          }))
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.message || 'Erreur lors de la création du produit')
      }
      
      const newProduct = await response.json()
      
      // Ajouter les traductions
      if (newProduct && newProduct.produit_id) {
        const translationPromises = translations
          .filter(t => t.designation)
          .map(translation => 
            fetch('/api/translations', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                object_id: newProduct.produit_id,
                object_type: 'PRODUIT',
                field: 'name',
                langage_id: translation.langage_id,
                value: translation.designation
              })
            })
          )

        // Associer les images sélectionnées
        const imagePromises = selectedImageIds.map((imgId) =>
          fetch(`/api/objects/${newProduct.produit_id}/images`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ image_id: imgId, type: 'PRODUIT' }),
          })
        )

        await Promise.all([...translationPromises, ...imagePromises])
      }
      
      toast({
        title: "Succès",
        description: "Le produit a été créé avec succès",
      })
      router.push('/produits')
    } catch (error) {
      console.error('Erreur lors de la création du produit:', error)
      toast({
        title: "Erreur",
        description: error instanceof Error ? error.message : "Une erreur est survenue",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <div>Chargement...</div>
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>
        <h1 className="text-2xl font-bold">Nouveau Produit</h1>
      </div>

      <form onSubmit={handleSubmit} className="max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-[#008ea9]" />
              Informations du produit
            </CardTitle>
            <CardDescription>
              Créez un nouveau produit en spécifiant ses caractéristiques
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom du produit *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Produit XYZ"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="code">Code produit *</Label>
                <Input
                  id="code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Ex: PRD001"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="colisage">Colisage</Label>
                <Input
                  id="colisage"
                  value={colisage}
                  onChange={(e) => setColisage(e.target.value)}
                  placeholder="Ex: 12 unités"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dosage">Dosage</Label>
                <Input
                  id="dosage"
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="Ex: 500mg"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gamme">Gamme</Label>
                <Select
                  value={selectedGammeId.toString()}
                  onValueChange={(value) => setSelectedGammeId(value === "none" ? "" : Number(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner une gamme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucune gamme</SelectItem>
                    {gammes.map((gamme) => (
                      <SelectItem key={gamme.gamme_id} value={gamme.gamme_id.toString()}>
                        {gamme.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="groupe">Groupe</Label>
                <Select
                  value={selectedGroupeId ? selectedGroupeId.toString() : "none"}
                  onValueChange={(value) => setSelectedGroupeId(value === "none" ? "" : Number(value))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Sélectionner un groupe" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Aucun groupe</SelectItem>
                    {groupes.map((groupe) => (
                      <SelectItem key={groupe.groupe_id} value={groupe.groupe_id.toString()}>
                        {groupe.groupename}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Section images masquée selon la demande */}

            <div className="flex items-center space-x-2">
              <Switch
                id="actif"
                checked={actif}
                onCheckedChange={setActif}
              />
              <Label htmlFor="actif">Produit actif</Label>
            </div>
          </CardContent>
        </Card>

        {/* Section des traductions */}
        <div className="space-y-4 border-t pt-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium flex items-center gap-2">
              <Languages className="h-5 w-5" />
              Traductions
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowTranslations(!showTranslations)}
            >
              {showTranslations ? 'Masquer les traductions' : 'Afficher les traductions'}
            </Button>
          </div>

          {showTranslations && (
            <div className="space-y-4">
              {translations.map((translation) => (
                <div key={translation.langage_id} className="grid grid-cols-12 gap-4 items-end">
                  <div className="col-span-3">
                    <Label>Langue</Label>
                    <Input
                      value={translation.langage.name}
                      disabled
                      className="bg-muted"
                    />
                  </div>
                  <div className="col-span-8">
                    <Label>Traduction</Label>
                    <Input
                      value={translation.designation}
                      onChange={(e) => handleTranslationChange(translation.langage_id, e.target.value)}
                      placeholder={`Nom du produit en ${translation.langage.name}`}
                      required
                    />
                  </div>
                  <div className="col-span-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleTranslationChange(translation.langage_id, '')}
                      title="Effacer"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-4 mt-6">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Annuler
          </Button>
          <Button 
            type="submit" 
            disabled={isSaving}
            className="bg-[#008ea9] hover:bg-[#007a94]"
          >
            {isSaving ? "Création..." : "Créer le produit"}
          </Button>
        </div>
      </form>
    </div>
  )
}
