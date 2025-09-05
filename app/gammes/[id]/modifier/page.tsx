"use client"

import React, { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Language {
  langage_id: number
  name: string
  code: string
}

interface Image {
  image_id: number
  name: string
  storage: string
}

interface Translation {
  object_has_langage_id: number
  langage_id: number
  designation: string
  langage: Language
}

interface GammeImage {
  object_has_image_id: number
  image_id: number
  image: Image
}

interface Gamme {
  gamme_id: number
  name: string
  actif: boolean
  ordre: number | null
  logo: string | null
  translations: Translation[]
  object_images: GammeImage[]
  _count: {
    produits: number
  }
}

export default function ModifierGammePage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const { toast } = useToast()
  const resolvedParams = React.use(params)
  const gammeId = Number.parseInt(resolvedParams.id)

  const [gamme, setGamme] = useState<Gamme | null>(null)
  const [name, setName] = useState("")
  const [actif, setActif] = useState(true)
  const [ordre, setOrdre] = useState<number | "">("")
  const [logo, setLogo] = useState("")
  const [selectedImageId, setSelectedImageId] = useState<number | "">("")
  const [translations, setTranslations] = useState<Translation[]>([])

  const [languages, setLanguages] = useState<Language[]>([])
  const [images, setImages] = useState<Image[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)

  // Fetch gamme data
  useEffect(() => {
    const fetchGamme = async () => {
      try {
        const response = await fetch(`/api/gammes/${gammeId}`)
        if (!response.ok) {
          throw new Error("Failed to fetch gamme")
        }
        const data = await response.json()
        setGamme(data)
        setName(data.name)
        setActif(data.actif)
        setOrdre(data.ordre || "")
        setLogo(data.logo || "")
        setTranslations(data.translations || [])
        
        // Set selected image if exists
        if (data.object_images && data.object_images.length > 0) {
          setSelectedImageId(data.object_images[0].image_id)
        }
      } catch (error) {
        console.error("Error fetching gamme:", error)
        toast({
          title: "Erreur",
          description: "Impossible de charger la gamme",
          variant: "destructive",
        })
      }
    }

    fetchGamme()
  }, [gammeId, toast])

  // Fetch languages
  useEffect(() => {
    const fetchLanguages = async () => {
      try {
        const response = await fetch("/api/languages")
        if (response.ok) {
          const data = await response.json()
          setLanguages(data)
        }
      } catch (error) {
        console.error("Error fetching languages:", error)
      }
    }

    fetchLanguages()
  }, [])

  // Fetch images
  useEffect(() => {
    const fetchImages = async () => {
      try {
        const response = await fetch("/api/images")
        if (response.ok) {
          const data = await response.json()
          setImages(data)
        }
      } catch (error) {
        console.error("Error fetching images:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchImages()
  }, [])

  const handleAddTranslation = () => {
    const newTranslation: Translation = {
      object_has_langage_id: 0,
      langage_id: 0,
      designation: "",
      langage: { langage_id: 0, name: "", code: "" },
    }
    setTranslations([...translations, newTranslation])
  }

  const handleRemoveTranslation = (index: number) => {
    setTranslations(translations.filter((_, i) => i !== index))
  }

  const handleTranslationChange = (index: number, field: string, value: string | number) => {
    const updatedTranslations = [...translations]
    if (field === "langage_id") {
      const selectedLanguage = languages.find((lang) => lang.langage_id === value)
      updatedTranslations[index] = {
        ...updatedTranslations[index],
        langage_id: value as number,
        langage: selectedLanguage || { langage_id: 0, name: "", code: "" },
      }
    } else {
      updatedTranslations[index] = {
        ...updatedTranslations[index],
        [field]: value,
      }
    }
    setTranslations(updatedTranslations)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      const response = await fetch(`/api/gammes/${gammeId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          actif,
          ordre: ordre === "" ? null : ordre,
          logo: logo || null,
          imageId: selectedImageId === "" ? null : selectedImageId,
          translations: translations.filter((t) => t.langage_id && t.designation),
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to update gamme")
      }

      toast({
        title: "Succès",
        description: "Gamme modifiée avec succès",
      })

      router.push("/gammes")
    } catch (error) {
      console.error("Error updating gamme:", error)
      toast({
        title: "Erreur",
        description: "Impossible de modifier la gamme",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <div>Chargement...</div>
  }

  if (!gamme) {
    return <div>Gamme non trouvée</div>
  }

  return (
    <div className="container mx-auto py-6">
      <div className="flex items-center gap-4 mb-6">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Button>
        <h1 className="text-2xl font-bold">Modifier la gamme</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Informations générales */}
        <Card>
          <CardHeader>
            <CardTitle>Informations générales</CardTitle>
            <CardDescription>Modifiez les informations de base de la gamme</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nom *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nom de la gamme"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ordre">Ordre</Label>
                <Input
                  id="ordre"
                  type="number"
                  value={ordre}
                  onChange={(e) => setOrdre(e.target.value === "" ? "" : Number(e.target.value))}
                  placeholder="Ordre d'affichage"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="logo">Logo</Label>
              <Input
                id="logo"
                value={logo}
                onChange={(e) => setLogo(e.target.value)}
                placeholder="URL du logo"
              />
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="actif" checked={actif} onCheckedChange={setActif} />
              <Label htmlFor="actif">Actif</Label>
            </div>
          </CardContent>
        </Card>

        {/* Traductions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Traductions
              <Button type="button" onClick={handleAddTranslation} size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Ajouter une traduction
              </Button>
            </CardTitle>
            <CardDescription>Ajoutez des traductions pour cette gamme</CardDescription>
          </CardHeader>
          <CardContent>
            {translations.length === 0 ? (
              <p className="text-muted-foreground">Aucune traduction ajoutée</p>
            ) : (
              <div className="space-y-4">
                {translations.map((translation, index) => (
                  <div key={index} className="flex items-end gap-4 p-4 border rounded-lg">
                    <div className="flex-1 space-y-2">
                      <Label>Langue</Label>
                      <Select
                        value={translation.langage_id.toString()}
                        onValueChange={(value) => handleTranslationChange(index, "langage_id", Number(value))}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Sélectionner une langue" />
                        </SelectTrigger>
                        <SelectContent>
                          {languages.map((language) => (
                            <SelectItem key={language.langage_id} value={language.langage_id.toString()}>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">{language.code}</Badge>
                                {language.name}
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex-1 space-y-2">
                      <Label>Traduction</Label>
                      <Input
                        value={translation.designation}
                        onChange={(e) => handleTranslationChange(index, "designation", e.target.value)}
                        placeholder="Nom traduit"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleRemoveTranslation(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Image */}
        <Card>
          <CardHeader>
            <CardTitle>Image</CardTitle>
            <CardDescription>Sélectionnez une image pour cette gamme</CardDescription>
          </CardHeader>
          <CardContent>
            <Select
              value={selectedImageId === "" ? "0" : selectedImageId.toString()}
              onValueChange={(value) => setSelectedImageId(value === "0" ? "" : Number(value))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Sélectionner une image (optionnel)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Aucune image</SelectItem>
                {images.map((image) => (
                  <SelectItem key={image.image_id} value={image.image_id.toString()}>
                    {image.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Annuler
          </Button>
          <Button type="submit" disabled={isSaving}>
            {isSaving ? "Modification..." : "Modifier la gamme"}
          </Button>
        </div>
      </form>
    </div>
  )
}
